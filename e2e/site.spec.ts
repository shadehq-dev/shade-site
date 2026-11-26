import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { PREVIEW_FILE } from '@shadestack/e2e/site-paths'

// The site's address in this run: SHADE's site.config.ts sets the port per test slot (4322 in slot 0).
const SITE = `http://localhost:${process.env.SITE_PORT ?? '4322'}`
// The site on Cloudflare's runtime (cloudflare.config.ts): its redirects are real ones, from `_redirects`.
const CLOUDFLARE = process.env.SITE_HOST === 'cloudflare'

// Every page carries a Content-Security-Policy; nothing a test does on the site may break it. Chromium logs each
// blocked script, style, image or call as "Refused to …".
const refused = new WeakMap<object, string[]>()
/** Every consent category's version, as the site's banner carries them: a stored choice holds only for these. */
let versions: Record<string, string> = {}
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage()
  await page.goto(`${SITE}/`)
  const data = JSON.parse((await page.locator('[data-shade-consent-data]').getAttribute('data-shade-consent-data'))!) as { categories: { key: string, version: string }[] }
  versions = Object.fromEntries(data.categories.map(category => [category.key, category.version]))
  await page.close()
})
test.beforeEach(async ({ page }, testInfo) => {
  // The test-consent plugin is on, so the consent banner asks on every page. Visitors in the other tests have
  // chosen already, so it covers nothing they click.
  if (!testInfo.title.startsWith('consent banner')) {
    await page.addInitScript(asked => localStorage.setItem('shade-consent', JSON.stringify({ asked, granted: [], at: new Date().toISOString() })), versions)
  }
  const list: string[] = []
  refused.set(page, list)
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) list.push(`${page.url()}: ${message.text()}`)
  })
})
test.afterEach(({ page }) => {
  expect(refused.get(page)).toEqual([])
})

test('every built page has a Content-Security-Policy without unsafe inline scripts', async ({ page }) => {
  await page.goto('/')
  const policy = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content')
  expect(policy).toMatch(/script-src 'self' 'wasm-unsafe-eval'/)
  expect(policy).not.toMatch(/script-src[^;]*unsafe-inline/)
  expect(policy).toContain('object-src \'none\'')
})

test('renders the home page from its elements, in Dutch', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Welkom · Voorbeeld')
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl')
  await expect(page.getByRole('heading', { level: 1, name: 'Welkom bij Voorbeeld' })).toBeVisible()
  await expect(page.locator('main h1')).toHaveCount(1)

  // Theme variables reach the page, and the site's styles as the last publish compiled them (decision 0015).
  // The theme starts at night (its default mode, as on SHADE's site): the dark primary, SHADE's ink on dark (#fafafa),
  // read as a computed colour since the theme's colours are registered as typed colours (decision 0015 point 20).
  await expect(page.locator('html')).toHaveAttribute('data-shade-mode', 'dark')
  const primary = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim())
  expect(primary).toBe('rgb(250, 250, 250)')
  // The styles are one file every page links to, named by what it holds and kept for good (Caddyfile): the theme's
  // web fonts and variables once, in it, then the styles, and no style block in the page (HT1).
  const stylesFile = await page.locator('link[rel="stylesheet"][href^="/styles/"]').getAttribute('href')
  expect(stylesFile).toMatch(/^\/styles\/[0-9a-f]{16}\.css$/)
  const styles = await page.request.get(stylesFile!)
  expect(styles.headers()['content-type']).toContain('text/css')
  const css = await styles.text()
  expect(css.match(/:root\{--color-primary:/g)).toHaveLength(1)
  await expect(page.locator('head style')).toHaveCount(0)
  const html = await (await page.request.get('/')).text()
  expect(html).not.toMatch(/data-astro-cid-|data-shade-style=/)
  const hooks = [...html.matchAll(/data-s="([0-9a-z]{1,7}):[\w-]+"/g)].map(match => match[0])
  expect(hooks.length).toBeGreaterThan(0)
  for (const hook of hooks) expect(css).toContain(`[${hook}]`)

  // The image is copied into the build, with its Dutch alt text and responsive sources.
  const image = page.getByRole('img', { name: 'Een blauwe lucht' })
  await expect(image).toBeVisible()
  expect(await image.getAttribute('src')).toMatch(/^\/media\//)
  expect(await image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  expect(await page.locator('picture source[type="image/webp"]').first().getAttribute('srcset')).toMatch(/^\/media\/.+ \d+w/)

  // Elements as they were built: a section with its id, a heading, bold text, a link.
  await expect(page.locator('section#werkwijze')).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Ons verhaal' })).toBeVisible()
  await expect(page.locator('strong', { hasText: 'snelle' })).toBeVisible()
  // A class and a node's own styles, as the last publish compiled them (decision 0015).
  await expect(page.getByText('Alles op één plek.')).toHaveCSS('font-size', '20px')
  await expect(page.getByRole('heading', { level: 2, name: 'Ons verhaal' })).toHaveCSS('color', 'rgb(11, 110, 79)')
  await expect(page.getByRole('link', { name: 'Neem contact op' })).toHaveAttribute('href', '/over-ons')

  // Header and footer from the layout.
  await expect(page.getByRole('navigation', { name: 'Hoofdmenu' }).getByRole('link', { name: 'Over ons' })).toHaveAttribute('href', '/over-ons')
  await expect(page.getByText(`© ${new Date().getFullYear()} Voorbeeld`)).toBeVisible()
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/shadehq-dev')
})

test('serves every language at its own path', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome to Example' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'A blue sky' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About us' })).toHaveAttribute('href', '/en/about-us')
  // Text without English falls back to Dutch.
  await expect(page.getByRole('heading', { name: 'Ons verhaal' })).toBeVisible()
  await expect(page.locator('link[rel="alternate"][hreflang="nl"]')).toHaveAttribute('href', SITE)
  // Shared links need an absolute image URL; the image is copied into the build.
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`^${SITE}/media/.+`))

  await page.goto('/en/about-us')
  // The English title template (settings per language).
  await expect(page).toHaveTitle('About us · Example')

  // One sitemap per language, with the translations as alternates (decision 0008).
  const index = await (await page.request.get('/sitemap.xml')).text()
  expect(index).toContain(`<loc>${SITE}/sitemap-nl.xml</loc>`)
  expect(index).toContain(`<loc>${SITE}/sitemap-en.xml</loc>`)
  const dutch = await (await page.request.get('/sitemap-nl.xml')).text()
  const english = await (await page.request.get('/sitemap-en.xml')).text()
  for (const path of ['', '/over-ons']) expect(dutch).toContain(`<loc>${SITE}${path}</loc>`)
  for (const path of ['/en', '/en/about-us']) expect(english).toContain(`<loc>${SITE}${path}</loc>`)
  expect(english).not.toContain(`<loc>${SITE}/over-ons</loc>`)
  expect(dutch).toContain(`hreflang="en" href="${SITE}/en/about-us"`)
  expect(english).toContain(`hreflang="x-default" href="${SITE}/over-ons"`)
})

test('the first Tab offers a skip link in the page language, which jumps to the content', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Naar de inhoud' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()

  await page.goto('/en')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await expect(page.getByRole('navigation', { name: 'Language' })).toHaveCount(0) // a list, named, not a navigation
  await expect(page.getByRole('list', { name: 'Language' })).toBeVisible()
})

test('works on a phone: the menu opens', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/')
  const link = page.getByRole('navigation', { name: 'Hoofdmenu' }).getByRole('link', { name: 'Over ons' })
  await expect(link).toBeHidden()
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(link).toBeVisible()
})

test('renders the head part of a server package installed on SHADE, compiled with the site (roadmap 15.3)', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('head meta[name="dev-probe"]')).toHaveAttribute('content', 'hello from a package')
})

test('shows the current year in the footer, also when the site was built last year', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2031-01-02T10:00:00Z'))
  await page.goto('/')
  await expect(page.getByRole('contentinfo')).toContainText('© 2031 Voorbeeld')
})

test('a visitor signs up, signs in and out on the account pages, built from the account starters', async ({ page }) => {
  const { visitor } = JSON.parse(readFileSync(PREVIEW_FILE, 'utf8')) as { visitor: { email: string, password: string } }
  const said = (words: string) => page.getByRole('status').filter({ hasText: words })

  // Signing up asks to confirm the address first.
  await page.goto('/sign-up')
  await expect(page.getByRole('heading', { name: 'Account maken' }).first()).toBeVisible()
  await page.getByLabel('Naam').fill('Bob Jansen')
  await page.getByLabel('E-mail').fill(`bob-${Date.now()}@voorbeeld.test`)
  await page.getByLabel('Wachtwoord').fill('een-lang-wachtwoord')
  await page.getByRole('button', { name: 'Account maken' }).click()
  await expect(said('bevestigen')).toBeVisible()

  // A wrong password is refused; the right one signs in and opens the account, and the session lasts a reload.
  await page.goto('/account')
  await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()
  await page.getByLabel('E-mail').fill(visitor.email)
  await page.getByLabel('Wachtwoord').fill('niet-het-wachtwoord')
  await page.getByRole('button', { name: 'Inloggen' }).click()
  await expect(said('klopt niet')).toBeVisible()
  // The password field is emptied after each try.
  await expect(page.getByLabel('Wachtwoord')).toHaveValue('')
  await page.getByLabel('Wachtwoord').fill(visitor.password)
  await page.getByRole('button', { name: 'Inloggen' }).click()
  await expect(page.getByText('Ingelogd als')).toContainText('Ann de Vries')
  await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeHidden()
  await page.reload()
  await expect(page.getByText('Ingelogd als')).toContainText('Ann de Vries')

  // Their own data, as a file: their account, and nobody else's.
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Mijn gegevens downloaden' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('my-data.json')
  const data = JSON.parse(readFileSync(await file.path(), 'utf8')) as { email: string, kinds: { key: string }[] }
  expect(data.email).toBe(visitor.email.toLowerCase())
  expect(data.kinds.map(kind => kind.key)).toContain('account-account')

  // Signing out goes back to the account page, which shows signing in again.
  await page.getByRole('button', { name: 'Uitloggen' }).click()
  await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()
  await expect(page.getByText('Ingelogd als')).toBeHidden()
})

test('the account pages keep the token of a link off the address bar, and out of the page (SHADE decision 0010)', async ({ page }) => {
  // A reset link carries its token in the fragment: the page shows the form, takes the token off the address bar and
  // posts it in the body. This one is not a real token, so the API refuses it.
  await page.goto('/reset-password#reset=not-a-real-reset-token')
  await expect(page.getByRole('heading', { name: 'Nieuw wachtwoord' }).last()).toBeVisible()
  await expect.poll(() => new URL(page.url()).hash).toBe('')
  // Nothing the page shows or keeps holds it.
  expect(await page.content()).not.toContain('not-a-real-reset-token')
  const posted = page.waitForRequest(request => request.url().endsWith('/api/v1/account/password-reset/confirm'))
  await page.getByLabel('Nieuw wachtwoord').fill('een-nieuw-wachtwoord')
  await page.getByRole('button', { name: 'Wachtwoord opslaan' }).click()
  const request = await posted
  expect(new URL(request.url()).search).toBe('')
  expect(request.postDataJSON()).toEqual({ token: 'not-a-real-reset-token', password: 'een-nieuw-wachtwoord' })
  await expect(page.getByRole('status').filter({ hasText: 'werkt niet meer' })).toBeVisible()

  // A query string is the page's own (a campaign's `?token=`, say): never read as an email link.
  await page.goto('/account?token=not-an-email-link')
  await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'werkt niet meer' })).toHaveCount(0)
  expect(new URL(page.url()).search).toBe('?token=not-an-email-link')
})

test('reports a visitor’s browser error to SHADE with the build’s release, and nothing else (error forwarding ER1)', async ({ page }) => {
  await page.goto('/')
  const release = await page.locator('meta[name="shade-release"]').getAttribute('content')
  expect(release).toMatch(/^[A-Za-z0-9][A-Za-z0-9._@+-]{0,99}$/)
  const reported = page.waitForRequest(request => request.url().endsWith('/api/v1/account/errors') && request.method() === 'POST')
  await page.evaluate(() => setTimeout(() => {
    throw new Error('The ER1 test throws on purpose')
  }))
  const request = await reported
  const body = JSON.parse(request.postData() ?? '{}') as Record<string, unknown>
  expect(body).toMatchObject({ name: 'Error', message: 'The ER1 test throws on purpose', path: '/', release })
  expect(Object.keys(body).sort()).toEqual(['message', 'name', 'path', 'release', 'stack'])
  // No cookie goes with it.
  expect(await request.headerValue('cookie')).toBeNull()
})

test('serves the built scripts without their source maps, or any reference to them (error forwarding ER2)', async ({ page, request }) => {
  await page.goto('/')
  const scripts = await page.locator('script[src*="/_astro/"]').evaluateAll(elements => elements.map(element => (element as HTMLScriptElement).src))
  expect(scripts.length).toBeGreaterThan(0)
  for (const script of scripts) {
    expect(await (await request.get(script)).text(), script).not.toContain('sourceMappingURL')
    expect((await request.get(`${script}.map`)).status(), `${script}.map`).toBe(404)
  }
})

test('sends old addresses on', async ({ page }) => {
  await page.goto('/team')
  await expect(page).toHaveURL(/\/over-ons$/)
  await expect(page).toHaveTitle('Over ons · Voorbeeld')
  if (CLOUDFLARE) {
    const moved = await page.request.get('/team', { maxRedirects: 0 })
    expect([moved.status(), moved.headers().location]).toEqual([301, expect.stringMatching(/\/over-ons$/)])
    return
  }
  // The build also writes the redirect for Caddy, which answers it with a real 301 (astro preview here has no Caddy).
  const rules = await (await page.request.get('/redirects.caddy')).text()
  const name = /(@redirect\d+) path \/team \/team\//.exec(rules)?.[1]
  expect(name).toBeTruthy()
  expect(rules).toContain(`redir ${name} /over-ons 301`)
})

test('sends old addresses with unusual characters on', async ({ page }) => {
  await page.goto('/caf%C3%A9')
  await expect(page).toHaveURL(/\/over-ons$/)
  if (CLOUDFLARE) {
    expect((await page.request.get('/caf%C3%A9', { maxRedirects: 0 })).status()).toBe(301)
    return
  }
  const rules = await (await page.request.get('/redirects.caddy')).text()
  expect(rules).toContain(' path /café /café/')
})

test('shows the editable not-found page for unknown paths', async ({ page }) => {
  const response = await page.goto('/bestaat-niet')
  expect(response?.status()).toBe(404)
  await expect(page.getByText('Deze pagina is verhuisd of bestaat niet meer.')).toBeVisible()
  // The seeded page has no heading of its own: its title is the page's h1, for screen readers.
  await expect(page.getByRole('heading', { level: 1, name: 'Niet gevonden' })).toHaveCount(1)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  for (const file of ['/sitemap-nl.xml', '/sitemap-en.xml']) expect(await (await page.request.get(file)).text()).not.toContain('/404')
})

test('consent banner: a plugin\'s head part waits inert until its category is allowed, then runs under the page\'s policy (decisions 0012, 0017)', async ({ page }) => {
  // The test-consent fixture's site part has only a head part, gated by its category (`consent.head`).
  await page.goto('/')
  await expect(page.locator('head template[data-shade-consent="test-consent.embed"]')).toHaveCount(1)
  await expect(page.locator('head meta[name="shade-test-head"]')).toHaveCount(0)
  expect(await page.evaluate(() => (window as unknown as { shadeTestHead?: boolean }).shadeTestHead)).toBeUndefined()

  // Allowed: cloned into the head, its inline script runs by the page's own hash (afterEach checks nothing was refused).
  await page.getByRole('region', { name: 'Jouw privacy' }).getByRole('button', { name: 'Alles toestaan' }).click()
  await expect(page.locator('head meta[name="shade-test-head"]')).toHaveAttribute('content', 'nl')
  expect(await page.evaluate(() => (window as unknown as { shadeTestHead?: boolean }).shadeTestHead)).toBe(true)

  // On the next page it runs at once, in the page's language.
  await page.goto('/en')
  await expect(page.locator('head meta[name="shade-test-head"]')).toHaveAttribute('content', 'en')
  expect(await page.evaluate(() => (window as unknown as { shadeTestHead?: boolean }).shadeTestHead)).toBe(true)
})

test('consent banner: an outside video waits behind its notice: load this one, or always allow its provider (decision 0017 point 6)', async ({ page }) => {
  // The About page holds the website plugin's "Video or map" starter with a Vimeo link; the visitor allows only what is necessary.
  await page.goto('/over-ons')
  await page.getByRole('region', { name: 'Jouw privacy' }).getByRole('button', { name: 'Alleen noodzakelijk' }).click()
  const embed = page.locator('[data-shade-embed="website.vimeo"]')
  await expect(embed.getByText('Rondleiding door de werkplaats')).toBeVisible()
  await expect(embed.getByText('Dit laadt van player.vimeo.com, pas als je het toestaat.')).toBeVisible()
  await expect(embed.getByRole('link', { name: 'Privacyverklaring' })).toHaveAttribute('href', 'https://vimeo.com/privacy')
  await expect(embed.locator('iframe')).toHaveCount(0)

  // Load this one: the frame, named by the title, from the player's embed address; nothing is kept.
  await embed.getByRole('button', { name: 'Alleen deze laden' }).click()
  const frame = embed.locator('iframe')
  await expect(frame).toHaveAttribute('src', 'https://player.vimeo.com/video/76979871')
  await expect(frame).toHaveAttribute('title', 'Rondleiding door de werkplaats')
  await expect(frame).toHaveAttribute('loading', 'lazy')
  await expect(frame).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('shade-consent')))!).granted).toEqual([])
  await page.reload()
  await expect(embed.locator('iframe')).toHaveCount(0)

  // Always allow: the provider's category is kept in the visitor's choice, so the next page loads it at once.
  await embed.getByRole('button', { name: /^Altijd toestaan: Vimeo/ }).click()
  await expect(embed.locator('iframe')).toHaveCount(1)
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('shade-consent')))!).granted).toEqual(['website.vimeo'])
  await page.reload()
  await expect(embed.locator('iframe')).toHaveAttribute('src', 'https://player.vimeo.com/video/76979871')
  expect(await page.evaluate(() => (window as unknown as { shadeConsent: { has: (key: string) => boolean } }).shadeConsent.has('website.vimeo'))).toBe(true)
})

test('consent banner: asks before anything that needs consent, and keeps the choice in the browser', async ({ page }) => {
  await page.goto('/')
  const banner = page.getByRole('region', { name: 'Jouw privacy' })
  await expect(banner).toBeVisible()
  const box = banner.getByRole('checkbox', { name: /Testinsluitingen/ })
  await expect(box).not.toBeChecked()
  // The three buttons look the same: none is pushed.
  const looks = await banner.locator('[data-consent-action]').evaluateAll(buttons => buttons.map(button => {
    const style = getComputedStyle(button)
    return `${style.backgroundColor} ${style.color} ${style.borderColor}`
  }))
  expect(looks).toHaveLength(3)
  expect(new Set(looks).size).toBe(1)
  expect(await page.evaluate(() => (window as unknown as { shadeConsent: { has: (key: string) => boolean } }).shadeConsent.has('test-consent.embed'))).toBe(false)

  // Allowing it tells the page's scripts at once, and is kept in the browser only.
  const granted = page.evaluate(() => new Promise<string[]>(resolve => document.addEventListener('shade:consent', event => resolve((event as CustomEvent<{ granted: string[] }>).detail.granted), { once: true })))
  await box.check()
  // Its category needs proof, so the choice is also sent as a receipt (decision 0017 point 6): a random reference, the
  // banner's configuration and the answers, nothing else.
  const receipt = page.waitForRequest(request => request.url().endsWith('/api/v1/account/consent-receipt'))
  await banner.getByRole('button', { name: 'Keuze opslaan' }).click()
  expect(await granted).toEqual(['test-consent.embed'])
  const sent = await receipt
  expect((await sent.response())?.status()).toBe(204)
  const body = sent.postDataJSON() as { receiptId: string, configuration: string, choices: { key: string, granted: boolean }[] }
  expect(Object.keys(body).sort()).toEqual(['choices', 'configuration', 'receiptId'])
  expect(body.choices).toContainEqual(expect.objectContaining({ key: 'test-consent.embed', granted: true }))
  await expect(banner).toBeHidden()
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('shade-consent')))!)).toMatchObject({ asked: versions, granted: ['test-consent.embed'] })

  // The next page does not ask again; the footer's Privacy settings reopens it with the choice (the floating button
  // stays hidden while the page has that link), and Only necessary takes it back.
  await page.reload()
  await expect(banner).toBeHidden()
  expect(await page.evaluate(() => (window as unknown as { shadeConsent: { has: (key: string) => boolean } }).shadeConsent.has('test-consent.embed'))).toBe(true)
  await expect(page.locator('[data-consent-reopen]')).toBeHidden()
  // A cookie the site set for the category (declared first-party, `shade_test_embed*`), and one it did not declare.
  await page.evaluate(() => {
    document.cookie = 'shade_test_embed_a=1; path=/'
    document.cookie = 'other_cookie=1; path=/'
  })
  await page.locator('[data-shade-consent-settings]').click()
  await expect(box).toBeChecked()
  // The banner's settings show the reference an admin finds the receipts by.
  await expect(banner.locator('[data-consent-receipt] code')).toHaveText(body.receiptId)
  // Taking it back expires the category's own cookies and reloads the page, so nothing it loaded keeps running.
  await Promise.all([page.waitForEvent('load'), banner.getByRole('button', { name: 'Alleen noodzakelijk' }).click()])
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('shade-consent')))!).granted).toEqual([])
  expect(await page.evaluate(() => document.cookie)).not.toContain('shade_test_embed_a')
  expect(await page.evaluate(() => document.cookie)).toContain('other_cookie=1')
  await expect(page.locator('head meta[name="shade-test-head"]')).toHaveCount(0)

  // A page without the footer's link still offers the floating Privacy settings button once the visitor chose.
  await page.locator('[data-shade-consent-settings]').evaluate(link => link.remove())
  await page.locator('[data-shade-consent-settings]').waitFor({ state: 'detached' })
  await page.evaluate(() => (window as unknown as { shadeConsent: { open: () => void } }).shadeConsent.open())
  await banner.getByRole('button', { name: 'Keuze opslaan' }).click()
  await expect(page.locator('[data-consent-reopen]')).toBeVisible()

  // In English on English pages.
  await page.evaluate(() => localStorage.removeItem('shade-consent'))
  await page.goto('/en')
  const english = page.getByRole('region', { name: 'Your privacy' })
  await expect(english.getByRole('checkbox', { name: /Test embeds/ })).toBeVisible()
  await expect(english.getByRole('button', { name: 'Allow all' })).toBeVisible()
})

test('serves the web fonts of the theme from the site itself', async ({ page }) => {
  await page.goto('/')
  // In the styles file, before the styles (HT1).
  const css = await (await page.request.get((await page.locator('link[rel="stylesheet"][href^="/styles/"]').getAttribute('href'))!)).text()
  const url = /@font-face\{font-family:"Voorbeeld Sans";src:url\("([^"]+)"\) format\("woff2"\);font-weight:100 900/.exec(css)?.[1]
  expect(url).toMatch(/^\/media\/.+\.woff2$/)
  // Preloaded, so the text does not wait for the CSS before the file is fetched.
  await expect(page.locator(`link[rel="preload"][as="font"][type="font/woff2"][crossorigin][href="${url}"]`)).toHaveCount(1)
  const file = await page.request.get(url!)
  expect(file.ok()).toBe(true)
  expect((await file.body()).subarray(0, 4).toString()).toBe('wOF2')
})

test('builds the not-found and account pages in every language', async ({ page }) => {
  // Caddy serves /en/404/ for missing English paths (caddy.spec.ts); here it is opened directly.
  await page.goto('/en/404')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)

  await page.goto('/en/account')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1, name: 'My account' })).toBeVisible()
  await expect(page).toHaveTitle('My account · Example')
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
})

