import { spawn, spawnSync, type ChildProcess } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

/*
 * The site's Worker (worker.ts, wrangler.jsonc) on Cloudflare's runtime, workerd, as `wrangler dev` runs it locally
 * (plan FK1): static files, the account API off by default, and nothing personal (the islands are the instance's). No
 * Cloudflare account: everything stays on this machine.
 */

const site = fileURLToPath(new URL('..', import.meta.url))
const scratch = join(site, '.wrangler', 'test-worker')

let wrangler: ChildProcess
let address = ''

/** A free port on 127.0.0.1. */
async function freePort(): Promise<number> {
  const server = createServer()
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  await new Promise(resolve => server.close(resolve))
  return port
}

/** Stops `wrangler dev` with the workerd process it started (on Windows, `kill` leaves the children running). */
function stop(child: ChildProcess | undefined): void {
  if (!child?.pid) return
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
  else child.kill('SIGTERM')
}

beforeAll(async () => {
  // The site's own wrangler.jsonc, its static files a scratch folder (a page and a not-found page) and its Worker the
  // site's worker.ts.
  rmSync(scratch, { recursive: true, force: true })
  mkdirSync(join(scratch, 'client', 'over-ons'), { recursive: true })
  writeFileSync(join(scratch, 'client', 'index.html'), '<p>Welkom</p>')
  writeFileSync(join(scratch, 'client', 'over-ons', 'index.html'), '<p>Over ons</p>')
  writeFileSync(join(scratch, 'client', '404.html'), '<p>Niet gevonden</p>')
  const config = JSON.parse(readFileSync(join(site, 'wrangler.jsonc'), 'utf8').split('\n').filter(line => !line.trim().startsWith('//')).join('\n')) as { main: string, assets: { directory: string } }
  writeFileSync(join(scratch, 'wrangler.json'), JSON.stringify({ ...config, main: join(site, config.main), assets: { ...config.assets, directory: join(scratch, 'client') } }))

  const port = await freePort()
  address = `http://127.0.0.1:${port}`
  const bin = join(site, 'node_modules', 'wrangler', 'bin', 'wrangler.js')
  wrangler = spawn(process.execPath, [bin, 'dev', '--config', join(scratch, 'wrangler.json'), '--ip', '127.0.0.1', '--port', String(port), '--show-interactive-dev-session=false'], {
    cwd: scratch,
    stdio: 'ignore',
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' }
  })
  const until = Date.now() + 90_000
  for (;;) {
    try {
      if ((await fetch(`${address}/`)).ok) break
    } catch {
      // Not up yet.
    }
    if (Date.now() > until || wrangler.exitCode !== null) throw new Error('wrangler dev did not start')
    await new Promise(resolve => setTimeout(resolve, 250))
  }
}, 120_000)

afterAll(() => {
  stop(wrangler)
  // Windows frees workerd's files a moment after it stops.
  rmSync(scratch, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 })
})

describe('the site\'s Worker on workerd (wrangler dev)', () => {
  it('serves the pages at their own addresses, without the trailing slash, as the site\'s Caddy does', async () => {
    expect(await (await fetch(`${address}/`)).text()).toBe('<p>Welkom</p>')
    expect(await (await fetch(`${address}/over-ons`)).text()).toBe('<p>Over ons</p>')
    const slash = await fetch(`${address}/over-ons/`, { redirect: 'manual' })
    expect([slash.status, slash.headers.get('location')]).toEqual([307, '/over-ons'])
    const missing = await fetch(`${address}/bestaat-niet`)
    expect([missing.status, await missing.text()]).toEqual([404, '<p>Niet gevonden</p>'])
  })

  it('leaves the account API off by default, and renders no personal part (the instance does)', async () => {
    const api = await fetch(`${address}/api/v1/account/session`, { headers: { cookie: 'shade_account.session_token=s' } })
    expect([api.status, api.headers.get('x-frame-options')]).toEqual([404, 'SAMEORIGIN'])
    expect((await fetch(`${address}/shade-island?island=x`)).status).toBe(404)
  })
})
