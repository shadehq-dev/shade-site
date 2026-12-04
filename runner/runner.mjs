// @ts-check
/**
 * The site runner (decision 0004, one image for every client): the site image holds the code, and this process
 * builds each client's site from their own SHADE instance, in their own container.
 * - On start, and on every `POST /rebuild` (SHADE's build hook), it runs the Astro build into a fresh folder,
 *   then switches `current` to it in one step: visitors never see a half-built site. Builds run one at a time; a
 *   rebuild asked for during a build runs once after it, however often it was asked.
 * - Caddy serves `current/client` (pages, assets, media) and passes islands and the account API on (Caddyfile.runner).
 * - The site's Node server of the current build (islands, /preview) starts at once with the previous build when the
 *   volume has one, and is restarted after each switch and after an unexpected exit (backoff, with a limit).
 * - `GET /health` reports the last build and the server. Its status is 503 only while no build was ever served: a
 *   failed build after a good one keeps serving the last good build, so the container stays healthy (the proxy drops
 *   an unhealthy one) and the failure shows in the body (`ok: false`, `lastError`), the log and the report to SHADE.
 *   The control port is internal; `/rebuild` needs SITE_REBUILD_TOKEN.
 * - After each build it reports the outcome to SHADE (`POST /api/packages/website/builds/report`, with the site's build
 *   token), so the admin only says "Site up to date" once the new build is live.
 * Plain Node, no dependencies, so the image needs nothing extra.
 */
import { spawn } from 'node:child_process'
import { timingSafeEqual } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { mkdir, readdir, rename, rm, symlink } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join } from 'node:path'

/**
 * Runs `build` one at a time. A request while a build runs schedules exactly one more after it.
 * @param {{ build: () => Promise<void>, onError?: (error: unknown) => void }} options
 */
export function createBuildQueue(options) {
  /** @type {Promise<void> | null} */
  let running = null
  let again = false
  /** @type {{ builds: number, failures: number, lastError: string | null, lastBuiltAt: string | null }} */
  const state = { builds: 0, failures: 0, lastError: null, lastBuiltAt: null }

  async function loop() {
    do {
      again = false
      try {
        await options.build()
        state.builds++
        state.lastError = null
        state.lastBuiltAt = new Date().toISOString()
      } catch (error) {
        state.failures++
        state.lastError = error instanceof Error ? error.message : String(error)
        options.onError?.(error)
      }
    } while (again)
    running = null
  }

  return {
    /** Asks for a build; resolves when the build that includes this request is done. */
    request() {
      if (running) {
        again = true
        return running
      }
      running = loop()
      return running
    },
    get busy() {
      return running !== null
    },
    state
  }
}

/**
 * The `/health` answer: 503 only when the last build failed and no build was ever served (`serving`: this process built
 * one, or the volume keeps one). Otherwise 200, also after a failed build: the previous build is still served, and the
 * failure is in the body (`ok: false`, `lastError`).
 * @param {{ builds: number, lastError: string | null }} state
 * @param {boolean} busy
 * @param {boolean} [serving]
 */
export function healthOf(state, busy, serving = state.builds > 0) {
  return { status: state.lastError && !serving ? 503 : 200, body: { ok: state.builds > 0 && !state.lastError, busy, ...state } }
}

/**
 * What the build and the site's server may see of the environment: the site's own settings (`FROM_SHADE_ENV` of
 * src/lib/build-env.ts, kept equal by a test) and what a Node process needs. The build runs plugin site code fetched
 * from SHADE and sees `process.env`, so never SITE_REBUILD_TOKEN or whatever else the platform sets on the container.
 */
export const CHILD_ENV = [
  'SHADE_API_URL', 'SHADE_API_TOKEN', 'SHADE_MEDIA_BASE_URL', 'SHADE_ACCOUNT_URL', 'SHADE_DEV_MODULES', 'ASTRO_KEY',
  'SITE_MEDIA_CACHE', 'SITE_OUT_DIR', 'ACCOUNT_API_URL', 'HOST', 'PORT',
  'PATH', 'HOME', 'NODE_ENV', 'NODE_OPTIONS', 'NODE_EXTRA_CA_CERTS', 'TZ', 'LANG', 'TMPDIR', 'TEMP', 'TMP', 'SYSTEMROOT',
  'HTTP_PROXY', 'HTTPS_PROXY', 'NO_PROXY', 'http_proxy', 'https_proxy', 'no_proxy'
]

/**
 * The environment of a child: only the `CHILD_ENV` variables of `env`, then `extra`.
 * @param {NodeJS.ProcessEnv} env
 * @param {Record<string, string>} [extra]
 * @returns {NodeJS.ProcessEnv}
 */
export function childEnv(env, extra = {}) {
  /** @type {NodeJS.ProcessEnv} */
  const picked = {}
  for (const name of CHILD_ENV) if (env[name] !== undefined) picked[name] = env[name]
  return { ...picked, ...extra }
}

/**
 * Builds into `target` with `build`; a failed build leaves no folder behind (it would count toward the builds kept, and
 * could become the "previous" build).
 * @param {string} target
 * @param {(target: string) => Promise<void>} build
 */
export async function buildInto(target, build) {
  try {
    await build(target)
  } catch (error) {
    await rm(target, { recursive: true, force: true })
    throw error
  }
}

/**
 * Keeps the newest `keep` complete builds (a rollback is a link away) and removes the rest, with any folder that never
 * completed (a build the process was killed in).
 * @param {string} buildsDir
 * @param {number} keep
 */
export async function pruneBuilds(buildsDir, keep) {
  const names = (await readdir(buildsDir)).filter(name => name.startsWith('build-')).sort().reverse()
  const complete = names.filter(name => serverOf(join(buildsDir, name)) !== null)
  const remove = [...names.filter(name => !complete.includes(name)), ...complete.slice(keep)]
  await Promise.all(remove.map(name => rm(join(buildsDir, name), { recursive: true, force: true })))
  return remove
}

/**
 * Keeps the site's Node server running: a restart waits for the old one to exit (SIGKILL after `killAfterMs`) before
 * the next starts, and an unexpected exit restarts it after a backoff, up to `maxRestarts` in a row (the count starts
 * again at a restart for a new build, and after a run of `stableMs`).
 * @param {{
 *   spawnServer: () => import('node:events').EventEmitter & { kill: (signal?: NodeJS.Signals) => boolean },
 *   log?: Pick<Console, 'error'>,
 *   backoff?: (failures: number) => number,
 *   maxRestarts?: number, stableMs?: number, killAfterMs?: number
 * }} options
 */
export function createServerSupervisor(options) {
  const { spawnServer, log = console, backoff = failures => Math.min(500 * 2 ** failures, 10_000), maxRestarts = 5, stableMs = 60_000, killAfterMs = 5000 } = options
  /** @type {{ proc: ReturnType<typeof spawnServer>, exited: Promise<void> } | null} */
  let current = null
  /** @type {ReturnType<typeof setTimeout> | null} */
  let timer = null
  let wanted = false
  let failures = 0
  let gaveUp = false

  function launch() {
    const proc = spawnServer()
    const startedAt = Date.now()
    /** @type {() => void} */
    let done = () => {}
    /** @type {Promise<void>} */
    const exited = new Promise((resolve) => { done = () => resolve() })
    const entry = { proc, exited }
    current = entry
    let ended = false
    /** @param {string} reason */
    const end = (reason) => {
      if (ended) return
      ended = true
      done()
      if (current !== entry) return // replaced or stopped on purpose
      current = null
      if (!wanted) return
      if (Date.now() - startedAt >= stableMs) failures = 0
      if (failures >= maxRestarts) {
        gaveUp = true
        log.error(`[runner] the site server ${reason}; giving up after ${maxRestarts} restarts, the next build starts it again`)
        return
      }
      const delay = backoff(failures++)
      log.error(`[runner] the site server ${reason}; restarting in ${delay} ms (${failures}/${maxRestarts})`)
      timer = setTimeout(() => {
        timer = null
        if (wanted && !current) launch()
      }, delay)
    }
    proc.once('exit', (code, signal) => end(`exited (code ${code}, signal ${signal})`))
    proc.once('error', error => end(`failed to run (${error instanceof Error ? error.message : String(error)})`))
  }

  function cancelTimer() {
    if (timer) clearTimeout(timer)
    timer = null
  }

  return {
    /** Starts the server of the current build; an old one is stopped first, and has exited when the new one starts. */
    async restart() {
      wanted = true
      failures = 0
      gaveUp = false
      cancelTimer()
      const old = current
      current = null
      if (old) {
        old.proc.kill('SIGTERM')
        const killer = setTimeout(() => old.proc.kill('SIGKILL'), killAfterMs)
        await old.exited
        clearTimeout(killer)
      }
      if (wanted && !current) launch()
    },
    /** Stops it for good (the runner is stopping). */
    stop() {
      wanted = false
      cancelTimer()
      current?.proc.kill('SIGTERM')
    },
    /** `up`, `down` (waiting to restart, or given up) or `none` (never started). */
    get status() {
      return current ? 'up' : wanted || gaveUp ? 'down' : 'none'
    }
  }
}

/**
 * Tells SHADE how a build went. Never throws: if SHADE can't be reached, that only means the admin keeps waiting.
 * @param {{ apiUrl?: string | undefined, token?: string | undefined, fetch?: typeof fetch }} options
 * @param {{ ok: boolean, error?: string, startedAt: string }} report
 */
export async function reportBuild(options, report) {
  if (!options.apiUrl || !options.token) return false
  try {
    const response = await (options.fetch ?? fetch)(`${options.apiUrl.replace(/\/+$/, '')}/api/packages/website/builds/report`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'authorization': `Bearer ${options.token}` },
      body: JSON.stringify(report.error ? { ...report, error: report.error.slice(0, 2000) } : report),
      signal: AbortSignal.timeout(10_000)
    })
    return response.ok
  } catch {
    return false
  }
}

/**
 * Constant-time comparison of the given token with the expected one.
 * @param {string | null | undefined} given
 * @param {string} expected
 */
export function tokenMatches(given, expected) {
  if (!expected || typeof given !== 'string') return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * The Astro CLI of the site, from its package's `bin` (its path changes between Astro versions).
 * @param {string} siteDir
 */
export function astroCli(siteDir) {
  const folder = join(siteDir, 'node_modules', 'astro')
  const { bin } = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
  return join(folder, typeof bin === 'string' ? bin : bin.astro)
}

/**
 * The Node server of the build `current` points to, if there is one (the volume keeps builds across restarts).
 * @param {string} current
 */
export function serverOf(current) {
  const entry = join(current, 'server', 'entry.mjs')
  return existsSync(entry) ? entry : null
}

/**
 * Runs a command, resolving on exit code 0.
 * @param {string} command
 * @param {string[]} args
 * @param {import('node:child_process').SpawnOptions} options
 */
function run(command, args, options) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', ...options })
    child.on('error', reject)
    child.on('exit', code => code === 0 ? resolve(undefined) : reject(new Error(`${command} ${args.join(' ')} exited with ${code}`)))
  })
}

async function main() {
  const env = process.env
  const siteDir = env.SITE_DIR ?? '/app/site'
  // Inside the site folder: the built Node server finds its packages in the site's node_modules from there.
  const buildsDir = env.SITE_BUILDS_DIR ?? join(siteDir, 'builds')
  const current = join(buildsDir, 'current')
  const token = env.SITE_REBUILD_TOKEN ?? ''
  const controlPort = Number(env.SITE_CONTROL_PORT ?? 8081)
  const serverPort = env.SITE_SERVER_PORT ?? '4321'
  const keep = Number(env.SITE_KEEP_BUILDS ?? 2)
  if (!token) console.warn('[runner] SITE_REBUILD_TOKEN is not set: /rebuild is refused')
  await mkdir(buildsDir, { recursive: true })

  const server = createServerSupervisor({
    spawnServer: () => spawn(process.execPath, [serverOf(current) ?? join(current, 'server', 'entry.mjs')], { stdio: 'inherit', env: childEnv(env, { HOST: '127.0.0.1', PORT: serverPort }) })
  })
  // Whether a build is being served: the one `current` points to (this process's, or the volume's from before).
  const serving = () => serverOf(current) !== null || existsSync(join(current, 'client'))

  const report = { apiUrl: env.SHADE_API_URL, token: env.SHADE_API_TOKEN }

  async function build() {
    const startedAt = new Date().toISOString()
    try {
      await buildAndSwitch()
    } catch (error) {
      await reportBuild(report, { ok: false, error: error instanceof Error ? error.message : String(error), startedAt })
      throw error
    }
    if (!(await reportBuild(report, { ok: true, startedAt }))) console.warn('[runner] could not report the build to SHADE')
  }

  async function buildAndSwitch() {
    const target = join(buildsDir, `build-${Date.now()}`)
    console.info(`[runner] building into ${target}`)
    await buildInto(target, () => run(process.execPath, [astroCli(siteDir), 'build'], { cwd: siteDir, env: childEnv(env, { SITE_MEDIA_CACHE: env.SITE_MEDIA_CACHE ?? join(buildsDir, 'media-cache'), SITE_OUT_DIR: target }) }))
    // Switch in one step: a new link next to the old one, then renamed over it.
    const next = `${current}-next`
    await rm(next, { force: true })
    await symlink(target, next, 'dir')
    await rename(next, current)
    await server.restart()
    // Caddy reads the new build's redirects (`redirects.caddy`) on reload; a failed reload keeps the old ones.
    await run('caddy', ['reload', '--config', join(siteDir, 'Caddyfile.runner'), '--adapter', 'caddyfile'], {})
      .catch(error => console.error('[runner] could not reload Caddy for the new redirects', error))
    // Keep the newest few good builds (a rollback is a link away), remove older ones.
    await pruneBuilds(buildsDir, keep)
    console.info('[runner] site switched to the new build')
  }

  const queue = createBuildQueue({ build, onError: error => console.error('[runner] build failed', error) })

  createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://runner')
    if (request.method === 'GET' && url.pathname === '/health') {
      const health = healthOf(queue.state, queue.busy, serving())
      response.writeHead(health.status, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ ...health.body, server: server.status }))
      return
    }
    if (request.method === 'POST' && url.pathname === '/rebuild') {
      const given = url.searchParams.get('token') ?? request.headers.authorization?.replace(/^Bearer\s+/i, '')
      if (!tokenMatches(given, token)) {
        response.writeHead(401)
        response.end()
        return
      }
      void queue.request()
      response.writeHead(202, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ queued: true }))
      return
    }
    response.writeHead(404)
    response.end()
  }).listen(controlPort, () => console.info(`[runner] control on :${controlPort}`))

  // Caddy serves the builds; it starts at once (showing the previous build, if the volume has one), and so does that
  // build's Node server (islands, /preview), instead of waiting for the new build.
  if (serverOf(current)) void server.restart()
  const caddy = spawn('caddy', ['run', '--config', join(siteDir, 'Caddyfile.runner'), '--adapter', 'caddyfile'], { stdio: 'inherit' })
  caddy.on('exit', code => process.exit(code ?? 1))
  const stop = () => {
    server.stop()
    caddy.kill('SIGTERM')
  }
  process.on('SIGTERM', stop)
  process.on('SIGINT', stop)

  await queue.request()
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('runner.mjs')) {
  main().catch((error) => {
    console.error('[runner]', error)
    process.exit(1)
  })
}
