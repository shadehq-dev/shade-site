import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { SITE_TOKEN_FILE } from '@shadestack/e2e/site-paths'

/*
 * The site is built with a build token (SHADE_API_TOKEN, an Astro server secret). It reads it while building and on
 * its Node server, and never writes it into what it ships: not into the pages and scripts visitors get, not into the
 * server's bundle. And no .env ends up in the build or on the site.
 */
const dist = fileURLToPath(new URL('../dist', import.meta.url))

function* files(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* files(path)
    else yield path
  }
}

test('ships no build token and no .env, in the pages or the server', () => {
  const token = readFileSync(SITE_TOKEN_FILE, 'utf8').trim()
  expect(token.length).toBeGreaterThan(20)
  const all = [...files(dist)]
  expect(all.some(path => path.endsWith(join('client', 'index.html')))).toBe(true)
  expect(all.filter(path => /(^|[\\/])\.env(\.|$)/.test(path))).toEqual([])
  expect(all.filter(path => readFileSync(path).includes(token))).toEqual([])
})

test('answers no .env', async ({ request }) => {
  const token = readFileSync(SITE_TOKEN_FILE, 'utf8').trim()
  for (const path of ['/.env', '/..%2f.env', '/%2e%2e/.env', '/..%5c.env']) {
    const answer = await request.get(path)
    expect(answer.status(), path).not.toBe(200)
    expect(await answer.text(), path).not.toContain(token)
  }
})
