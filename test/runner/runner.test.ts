import { describe, expect, it } from 'vitest'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { EventEmitter } from 'node:events'
import { existsSync } from 'node:fs'
import { FROM_SHADE_ENV } from '../../src/lib/build-env.ts'
import { astroCli, buildInto, CHILD_ENV, childEnv, createBuildQueue, createServerSupervisor, healthOf, pruneBuilds, reportBuild, serverOf, tokenMatches } from '../../runner/runner.mjs'

describe('the site runner', () => {
  it('builds one at a time, and once more for any number of requests during a build', async () => {
    let builds = 0
    let release: () => void = () => {}
    const queue = createBuildQueue({
      build: () => {
        builds++
        return new Promise<void>((resolve) => {
          release = resolve
        })
      }
    })
    const first = queue.request()
    expect(queue.busy).toBe(true)
    // Three publishes while the first build runs: one more build, not three.
    void queue.request()
    void queue.request()
    const last = queue.request()
    release()
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(builds).toBe(2)
    release()
    await Promise.all([first, last])
    expect(builds).toBe(2)
    expect(queue.busy).toBe(false)
    expect(queue.state.builds).toBe(2)
  })

  it('records a failed build and carries on with the next', async () => {
    let fail = true
    const errors: unknown[] = []
    const queue = createBuildQueue({ build: async () => {
      if (fail) throw new Error('SHADE did not answer')
    }, onError: error => void errors.push(error) })
    await queue.request()
    expect(queue.state).toMatchObject({ builds: 0, failures: 1, lastError: 'SHADE did not answer' })
    fail = false
    await queue.request()
    expect(queue.state).toMatchObject({ builds: 1, failures: 1, lastError: null })
    expect(errors).toHaveLength(1)
  })

  it('only takes the rebuild token it was given', () => {
    expect(tokenMatches('secret-token', 'secret-token')).toBe(true)
    expect(tokenMatches('secret-tokeN', 'secret-token')).toBe(false)
    expect(tokenMatches('short', 'secret-token')).toBe(false)
    expect(tokenMatches(undefined, 'secret-token')).toBe(false)
    expect(tokenMatches('anything', '')).toBe(false)
  })

  it('finds the Astro CLI of the site', () => {
    const site = fileURLToPath(new URL('../..', import.meta.url))
    expect(astroCli(site)).toBe(join(site, 'node_modules', 'astro', 'bin', 'astro.mjs'))
  })

  it('keeps /health at 200 after a failed build while a build is served, and answers 503 only without any', () => {
    expect(healthOf({ builds: 0, lastError: null }, true).status).toBe(200)
    expect(healthOf({ builds: 3, lastError: null }, false)).toMatchObject({ status: 200, body: { ok: true } })
    // A failed build after a good one: the old build is served, the failure stays visible in the body.
    expect(healthOf({ builds: 3, lastError: 'astro build exited with 1' }, false)).toMatchObject({ status: 200, body: { ok: false, lastError: 'astro build exited with 1' } })
    // Failed before any build (and none on the volume): unhealthy.
    expect(healthOf({ builds: 0, lastError: 'astro build exited with 1' }, false)).toMatchObject({ status: 503, body: { ok: false } })
    // The volume kept a build from before this process started.
    expect(healthOf({ builds: 0, lastError: 'astro build exited with 1' }, false, true).status).toBe(200)
  })

  it('gives the build and the server the site\'s settings, never the rebuild token', () => {
    const env = { PATH: '/bin', SHADE_API_URL: 'https://admin.example.org', SHADE_API_TOKEN: 'shd_x', SITE_REBUILD_TOKEN: 'secret', COOLIFY_SECRET: 'x' }
    expect(childEnv(env, { SITE_OUT_DIR: '/out' })).toEqual({ PATH: '/bin', SHADE_API_URL: 'https://admin.example.org', SHADE_API_TOKEN: 'shd_x', SITE_OUT_DIR: '/out' })
    for (const name of FROM_SHADE_ENV) expect(CHILD_ENV).toContain(name)
    expect(CHILD_ENV).not.toContain('SITE_REBUILD_TOKEN')
  })

  it('leaves no folder after a failed build, and keeps only complete builds', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'runner-'))
    try {
      const complete = async (name: string) => {
        await mkdir(join(dir, name, 'server'), { recursive: true })
        await writeFile(join(dir, name, 'server', 'entry.mjs'), '')
      }
      await complete('build-1')
      await complete('build-2')
      const target = join(dir, 'build-3')
      await expect(buildInto(target, async () => {
        await mkdir(join(target, 'client'), { recursive: true })
        throw new Error('astro build exited with 1')
      })).rejects.toThrow('astro build exited with 1')
      expect(existsSync(target)).toBe(false)
      // A folder left by a killed process is not a build either.
      await mkdir(join(dir, 'build-4', 'client'), { recursive: true })
      await complete('build-0')
      const removed = await pruneBuilds(dir, 2)
      expect(removed.sort()).toEqual(['build-0', 'build-4'])
      expect(existsSync(join(dir, 'build-1'))).toBe(true)
      expect(existsSync(join(dir, 'build-2'))).toBe(true)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  describe('the site server supervisor', () => {
    class FakeServer extends EventEmitter {
      signals: string[] = []
      constructor(private readonly exitOn: string | null = 'SIGTERM') {
        super()
      }

      kill(signal: NodeJS.Signals = 'SIGTERM') {
        this.signals.push(signal)
        if (signal === this.exitOn || signal === 'SIGKILL') setTimeout(() => this.emit('exit', null, signal), 0)
        return true
      }
    }
    const quiet = { error: () => {} }
    const pause = () => new Promise(resolve => setTimeout(resolve, 20))

    it('restarts the server when it exits unexpectedly, up to a limit', async () => {
      const servers: FakeServer[] = []
      const supervisor = createServerSupervisor({ spawnServer: () => servers[servers.push(new FakeServer()) - 1]!, log: quiet, backoff: () => 1, maxRestarts: 2 })
      await supervisor.restart()
      expect(supervisor.status).toBe('up')
      servers[0]!.emit('exit', 1, null)
      expect(supervisor.status).toBe('down')
      await pause()
      expect(servers).toHaveLength(2)
      expect(supervisor.status).toBe('up')
      servers[1]!.emit('exit', 1, null)
      await pause()
      servers[2]!.emit('exit', 1, null)
      await pause()
      // Two restarts used: it gives up, and a new build starts it again.
      expect(servers).toHaveLength(3)
      expect(supervisor.status).toBe('down')
      await supervisor.restart()
      expect(servers).toHaveLength(4)
      expect(supervisor.status).toBe('up')
      supervisor.stop()
    })

    it('waits for the old server to exit before starting the next, and kills one that will not', async () => {
      const servers: FakeServer[] = []
      const order: string[] = []
      const supervisor = createServerSupervisor({
        spawnServer: () => {
          const server = new FakeServer(servers.length === 0 ? null : 'SIGTERM')
          servers.push(server)
          const number = servers.length
          order.push(`start ${number}`)
          server.on('exit', () => order.push(`exit ${number}`))
          return server
        },
        log: quiet,
        killAfterMs: 5
      })
      await supervisor.restart()
      await supervisor.restart()
      expect(servers[0]!.signals).toEqual(['SIGTERM', 'SIGKILL'])
      expect(order).toEqual(['start 1', 'exit 1', 'start 2'])
      // A replaced server's exit is not a crash: no third server.
      await pause()
      expect(servers).toHaveLength(2)
      supervisor.stop()
    })
  })

  it('reports each build to SHADE with the read token, and never throws', async () => {
    const calls: { url: string, init: RequestInit }[] = []
    const fetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, init })
      return new Response('{}', { status: 200 })
    }) as unknown as typeof globalThis.fetch
    expect(await reportBuild({ apiUrl: 'https://admin.example.org/', token: 'shd_x', fetch }, { ok: false, error: 'boom', startedAt: '2026-10-11T10:00:00.000Z' })).toBe(true)
    expect(calls[0]!.url).toBe('https://admin.example.org/api/packages/website/builds/report')
    expect((calls[0]!.init.headers as Record<string, string>).authorization).toBe('Bearer shd_x')
    expect(JSON.parse(calls[0]!.init.body as string)).toEqual({ ok: false, error: 'boom', startedAt: '2026-10-11T10:00:00.000Z' })
    // Without an API address or token there is nothing to report; SHADE being down is not an error.
    expect(await reportBuild({ token: 'shd_x', fetch }, { ok: true, startedAt: '2026-10-11T10:00:00.000Z' })).toBe(false)
    const down = (async () => {
      throw new Error('ECONNREFUSED')
    }) as unknown as typeof globalThis.fetch
    expect(await reportBuild({ apiUrl: 'https://admin.example.org', token: 'shd_x', fetch: down }, { ok: true, startedAt: '2026-10-11T10:00:00.000Z' })).toBe(false)
  })

  it('finds the server of the previous build after a restart, so it starts without waiting for a new one', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'runner-'))
    try {
      expect(serverOf(join(dir, 'current'))).toBeNull()
      await mkdir(join(dir, 'current', 'server'), { recursive: true })
      await writeFile(join(dir, 'current', 'server', 'entry.mjs'), '')
      expect(serverOf(join(dir, 'current'))).toBe(join(dir, 'current', 'server', 'entry.mjs'))
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
