import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { PREVIEW_FILE } from '@shadestack/e2e/site-paths'

// The site on Cloudflare's runtime (plan FK1, cloudflare.config.ts): its Worker on workerd serves the files, the
// per-visitor parts the build sealed come from the site's Node server at its own address (as on the instance), and the
// account API stays at SHADE's own address (forwarding off).
const SITE = `http://localhost:${process.env.SITE_PORT ?? '4322'}`

// Visitors here have chosen already, so the consent banner (the site's own tests cover it) covers nothing they click.
let versions: Record<string, string> = {}
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage()
  await page.goto(`${SITE}/`)
  const data = JSON.parse((await page.locator('[data-shade-consent-data]').getAttribute('data-shade-consent-data'))!) as { categories: { key: string, version: string }[] }
  versions = Object.fromEntries(data.categories.map(category => [category.key, category.version]))
  await page.close()
})
test.beforeEach(async ({ page }) => {
  await page.addInitScript(asked => localStorage.setItem('shade-consent', JSON.stringify({ asked, granted: [], at: new Date().toISOString() })), versions)
})

test('fills a per-visitor part from the instance, never from the static host: for nobody, then for the visitor who signed in', async ({ page }) => {
  const islands: { origin: string, status: number, cache: string | null, cors: string | null }[] = []
  page.on('response', (response) => {
    const url = new URL(response.url())
    if (url.pathname === '/shade-island') islands.push({ origin: url.origin, status: response.status(), cache: response.headers()['cache-control'] ?? null, cors: response.headers()['access-control-allow-origin'] ?? null })
  })
  await page.goto('/nieuws')
  await expect(page.getByRole('link', { name: 'Log in voor je eigen overzicht' })).toBeVisible()
  await expect(page.locator('main')).not.toContainText('Welkom terug')
  // The page as built holds the island sealed, never its content; the Node server at its own address answered it, for
  // this site only, never cached.
  expect(await page.locator('shade-island[data-shade-defer]').count()).toBeGreaterThan(0)
  expect(islands.length).toBeGreaterThan(0)
  for (const island of islands) {
    expect(island.origin).not.toBe(SITE)
    expect([island.status, island.cache, island.cors]).toEqual([200, 'private, no-store', SITE])
  }

  const { visitor } = JSON.parse(readFileSync(PREVIEW_FILE, 'utf8')) as { visitor: { email: string, password: string } }
  await page.goto('/account')
  await page.getByLabel('E-mail').fill(visitor.email)
  await page.getByLabel('Wachtwoord').fill(visitor.password)
  await page.getByRole('button', { name: 'Inloggen' }).click()
  await expect(page.getByText('Ingelogd als')).toContainText('Ann de Vries')
  await page.goto('/nieuws')
  await expect(page.locator('main')).toContainText('Welkom terug, Ann de Vries')
  await expect(page.getByRole('link', { name: 'Log in voor je eigen overzicht' })).toBeHidden()
})

test('leaves the account API off by default and serves pages with the site\'s headers', async ({ request }) => {
  // Forwarding is off and the Worker renders nothing: the site's own domain has no account API and no island route.
  for (const path of ['/api/v1/account/session', '/_server-islands/ShadeServerIsland', '/shade-island?island=x']) {
    expect((await request.get(`${SITE}${path}`)).status(), path).toBe(404)
  }
  const page = await request.get(`${SITE}/over-ons`)
  expect(page.status()).toBe(200)
  expect(page.headers()['x-frame-options']).toBe('SAMEORIGIN')
  expect(page.headers()['x-content-type-options']).toBe('nosniff')
  // A path with no page gets the nearest not-found page, with 404.
  const missing = await request.get(`${SITE}/en/bestaat-niet`)
  expect(missing.status()).toBe(404)
})
