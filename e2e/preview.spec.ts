import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { signIn } from '@shadestack/e2e/helpers'
import { PREVIEW_FILE } from '@shadestack/e2e/site-paths'

// The site's own draft route (src/pages/preview.astro) and the policy its middleware gives it, on the built site:
// its answers without a token, and a theme draft shown on it with a preview link the admin makes (SHADE's site seed
// registers this site as a frontend with its preview route).

const SITE = `http://localhost:${process.env.SITE_PORT ?? '4322'}`

test('/preview asks for a token, and says an unknown one is expired', async ({ request }) => {
  const missing = await request.get(`${SITE}/preview`)
  expect(missing.status()).toBe(400)
  expect(await missing.text()).toBe('Missing preview token')

  const expired = await request.get(`${SITE}/preview?token=not-a-token`)
  expect([401, 404]).toContain(expired.status())
  expect(await expired.text()).toContain('This preview link has expired')
})

test('a draft is never cached or indexed, and only the admin may frame it, with or without a trailing slash', async ({ request }) => {
  for (const path of ['/preview', '/preview/', '/preview?token=not-a-token', '/preview/?token=not-a-token']) {
    const response = await request.get(`${SITE}${path}`)
    expect(response.headers()['cache-control'], path).toBe('no-store')
    expect(response.headers()['x-robots-tag'], path).toBe('noindex, nofollow')
    expect(response.headers()['content-security-policy'], path).toMatch(/frame-ancestors 'self' https?:\/\/[^ ;]+/)
  }
})

test('the preview link of a theme draft shows the home page in the draft colours, and publishes nothing', async ({ page }) => {
  const { api, admin } = JSON.parse(readFileSync(PREVIEW_FILE, 'utf8')) as { api: string, admin: { email: string, password: string } }
  const primary = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim())
  await signIn(page, admin.email, admin.password, { at: api })
  const headers = { origin: new URL(api).origin }

  // A draft of the website plugin's theme, with another primary colour by day and at night: nothing is published.
  const theme = await page.request.get(`${api}/api/collections/website-theme/1`)
  expect(theme.ok(), await theme.text()).toBe(true)
  const current = await theme.json() as { data: { tokens: Record<string, Record<string, unknown>> }, meta: { latestVersionId: string, publishedVersionId: string | null } }
  expect(current.meta.publishedVersionId).not.toBeNull()
  const { tokens } = current.data
  const draft = { ...tokens, colors: { ...tokens.colors, primary: '#123456' }, darkColors: { ...tokens.darkColors, primary: '#123456' } }
  const saved = await page.request.put(`${api}/api/collections/website-theme/1`, { headers, data: { data: { ...current.data, tokens: draft }, baseVersionId: current.meta.latestVersionId } })
  expect(saved.ok(), await saved.text()).toBe(true)

  // The Preview button's link: on this site's /preview, with a signed token.
  const made = await page.request.post(`${api}/api/collections/website-theme/1/preview`, { headers, data: {} })
  expect(made.status(), await made.text()).toBe(201)
  const { url } = await made.json() as { url: string }
  expect(new URL(url).pathname).toBe('/preview')

  await page.goto(url)
  await expect(page.getByRole('heading', { level: 1, name: 'Welkom bij Voorbeeld' })).toBeVisible()
  expect(await primary()).toBe('rgb(18, 52, 86)')
  // Previewing published nothing: the theme's published version is the one before the draft, and the draft is its latest.
  const after = await page.request.get(`${api}/api/collections/website-theme/1`)
  expect(after.ok(), await after.text()).toBe(true)
  const { meta } = await after.json() as { meta: { latestVersionId: string, publishedVersionId: string | null } }
  expect(meta.publishedVersionId).toBe(current.meta.publishedVersionId)
  expect(meta.latestVersionId).not.toBe(current.meta.publishedVersionId)
})

test('a draft theme\'s web font reaches the preview, and the live site keeps the published theme', async ({ page }) => {
  const { api, admin } = JSON.parse(readFileSync(PREVIEW_FILE, 'utf8')) as { api: string, admin: { email: string, password: string } }
  await signIn(page, admin.email, admin.password, { at: api })
  const headers = { origin: new URL(api).origin }

  const uploaded = await page.request.post(`${api}/api/media`, {
    multipart: { file: { name: 'preview-font.woff2', mimeType: 'font/woff2', buffer: readFileSync(new URL('fixtures/test-font.woff2', import.meta.url)) } }
  })
  expect(uploaded.ok(), await uploaded.text()).toBe(true)
  const [font] = await uploaded.json() as { id: string }[]

  // A draft with a web font of the media library: nothing is published.
  const theme = await page.request.get(`${api}/api/collections/website-theme/1`)
  expect(theme.ok(), await theme.text()).toBe(true)
  const current = await theme.json() as { data: { tokens: Record<string, unknown> }, meta: { latestVersionId: string, publishedVersionId: string | null } }
  const tokens = { ...current.data.tokens, webFonts: [{ family: 'Voorbeeld Preview', mediaId: font!.id, weight: 'variable', style: 'normal' }] }
  const saved = await page.request.put(`${api}/api/collections/website-theme/1`, { headers, data: { data: { ...current.data, tokens }, baseVersionId: current.meta.latestVersionId } })
  expect(saved.ok(), await saved.text()).toBe(true)

  const made = await page.request.post(`${api}/api/collections/website-theme/1/preview`, { headers, data: {} })
  expect(made.status(), await made.text()).toBe(201)
  const { url } = await made.json() as { url: string }

  // The preview declares the face with the file of the entry's media, and that file is served as a font.
  await page.goto(url)
  await expect(page.getByRole('heading', { level: 1, name: 'Welkom bij Voorbeeld' })).toBeVisible()
  const css = await page.evaluate(() => [...document.querySelectorAll('style')].map(style => style.textContent).join('\n'))
  const face = /@font-face\s*\{[^}]*Voorbeeld Preview[^}]*url\(["']?([^)"']+)["']?\)/.exec(css)
  expect(face, 'the draft theme\'s @font-face').not.toBeNull()
  const file = await page.request.get(new URL(face![1]!, page.url()).toString())
  expect(file.ok()).toBe(true)
  expect(file.headers()['content-type']).toContain('font/woff2')

  // The published theme is the version it was; the site's home page is the build's, with no trace of the draft's font.
  const after = await page.request.get(`${api}/api/collections/website-theme/1`)
  const { meta } = await after.json() as { meta: { publishedVersionId: string | null } }
  expect(meta.publishedVersionId).toBe(current.meta.publishedVersionId)
  expect(await (await page.request.get(`${SITE}/`)).text()).not.toContain('Voorbeeld Preview')
})

test('the preview of a release holding a theme draft shows the draft colour and font, and the live site keeps the published theme', async ({ page }) => {
  const { api, admin } = JSON.parse(readFileSync(PREVIEW_FILE, 'utf8')) as { api: string, admin: { email: string, password: string } }
  const primary = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim())
  await signIn(page, admin.email, admin.password, { at: api })
  const headers = { origin: new URL(api).origin }

  const uploaded = await page.request.post(`${api}/api/media`, {
    multipart: { file: { name: 'release-font.woff2', mimeType: 'font/woff2', buffer: readFileSync(new URL('fixtures/test-font.woff2', import.meta.url)) } }
  })
  expect(uploaded.ok(), await uploaded.text()).toBe(true)
  const [font] = await uploaded.json() as { id: string }[]

  // A theme draft with another primary colour and a web font: nothing is published.
  const theme = await page.request.get(`${api}/api/collections/website-theme/1`)
  expect(theme.ok(), await theme.text()).toBe(true)
  const current = await theme.json() as { data: { tokens: Record<string, Record<string, unknown>> }, meta: { latestVersionId: string, publishedVersionId: string | null } }
  const { tokens } = current.data
  const draft = {
    ...tokens,
    colors: { ...tokens.colors, primary: '#654321' },
    darkColors: { ...tokens.darkColors, primary: '#654321' },
    webFonts: [{ family: 'Voorbeeld Release', mediaId: font!.id, weight: 'variable', style: 'normal' }]
  }
  const saved = await page.request.put(`${api}/api/collections/website-theme/1`, { headers, data: { data: { ...current.data, tokens: draft }, baseVersionId: current.meta.latestVersionId } })
  expect(saved.ok(), await saved.text()).toBe(true)

  // The theme goes into a release, and the release's preview link opens on this site's /preview.
  const plugin = await page.request.put(`${api}/api/plugins/catalog/editorial/enabled`, { headers, data: { enabled: true } })
  expect(plugin.ok(), await plugin.text()).toBe(true)
  const release = await page.request.post(`${api}/api/plugins/editorial/releases`, { headers, data: { name: `Nieuwe huisstijl ${Date.now()}` } })
  expect(release.ok(), await release.text()).toBe(true)
  const { id } = await release.json() as { id: string }
  const added = await page.request.post(`${api}/api/plugins/editorial/releases/${id}/items`, { headers, data: { collection: 'website-theme', id: '1', action: 'publish' } })
  expect(added.ok(), await added.text()).toBe(true)
  const made = await page.request.post(`${api}/api/plugins/editorial/releases/${id}/preview`, { headers, data: {} })
  expect(made.ok(), await made.text()).toBe(true)
  const { url } = await made.json() as { url: string }
  expect(new URL(url).pathname).toBe('/preview')

  await page.goto(url)
  await expect(page.getByRole('heading', { level: 1, name: 'Welkom bij Voorbeeld' })).toBeVisible()
  expect(await primary()).toBe('rgb(101, 67, 33)')
  const css = await page.evaluate(() => [...document.querySelectorAll('style')].map(style => style.textContent).join('\n'))
  const face = /@font-face\s*\{[^}]*Voorbeeld Release[^}]*url\(["']?([^)"']+)["']?\)/.exec(css)
  expect(face, 'the release theme\'s @font-face').not.toBeNull()
  const file = await page.request.get(new URL(face![1]!, page.url()).toString())
  expect(file.ok()).toBe(true)
  expect(file.headers()['content-type']).toContain('font/woff2')

  // The release is open and the theme unpublished: the published theme is the version it was, and the built site has no trace of the draft.
  const after = await page.request.get(`${api}/api/collections/website-theme/1`)
  expect(after.ok(), await after.text()).toBe(true)
  const { meta } = await after.json() as { meta: { publishedVersionId: string | null } }
  expect(meta.publishedVersionId).toBe(current.meta.publishedVersionId)
  const live = await (await page.request.get(`${SITE}/`)).text()
  expect(live).not.toContain('Voorbeeld Release')
  expect(live).not.toContain('#654321')
})
