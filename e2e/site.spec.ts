import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { PREVIEW_FILE } from '@shadestack/e2e/site-paths'

// The site's address in this run: SHADE's site.config.ts sets the port per test slot (4322 in slot 0).
const SITE = `http://localhost:${process.env.SITE_PORT ?? '4322'}`

// Every page carries a Content-Security-Policy; nothing a test does on the site may break it. Chromium logs each
// blocked script, style, image or call as "Refused to …".
const refused = new WeakMap<object, string[]>()
test.beforeEach(async ({ page }, testInfo) => {
  // The test-consent plugin is on, so the consent banner asks on every page. Visitors in the other tests have
  // chosen already, so it covers nothing they click.
  if (!testInfo.title.startsWith('consent banner')) {
    await page.addInitScript(() => localStorage.setItem('shade-consent', JSON.stringify({ asked: ['test-consent.embed'], granted: [], at: new Date().toISOString() })))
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
  const primary = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim())
  expect(primary).toBe('#2563eb')
  expect(await page.locator('style[data-shade-styles]').textContent()).toContain('--color-primary')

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

  // One sitemap per language, with the translations as alternates (decision 0005).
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

/**
 * Hosts the preview like the page editor does: an iframe on a page of the admin (its sign-in page, a real admin
 * page with the admin's Content-Security-Policy, which must allow framing the site's preview).
 */
async function openEditorStandIn(page: Page, api: string) {
  await page.goto(`${api}/login`)
  await page.waitForLoadState('networkidle')
}

test('renders the layout editor\'s updates with the token the editor renews', async ({ page }) => {
  const { api, preview } = JSON.parse(readFileSync(PREVIEW_FILE, 'utf8')) as { api: string, preview: string }
  await openEditorStandIn(page, api)
  const send = (message: Record<string, unknown>) => page.evaluate(({ message, origin }) => {
    document.querySelector('iframe')!.contentWindow!.postMessage({ source: 'shade', v: 1, ...message }, origin)
  }, { message, origin: new URL(preview).origin })
  await page.evaluate(async (src) => {
    const ready = new Promise<void>(resolve => window.addEventListener('message', (event) => {
      if (event.data?.type === 'ready') resolve()
    }))
    const frame = document.createElement('iframe')
    frame.src = src
    frame.style.width = '1000px'
    frame.style.height = '600px'
    document.body.append(frame)
    await ready
  }, preview)
  const frame = page.frames().find(candidate => candidate.url().includes('/preview'))!
  const footer = (copyright: string) => send({ type: 'layout', footer: { columns: [], social: [], copyright } })

  // A token the server refuses: the update is not shown.
  await send({ type: 'token', token: 'not-a-valid-token' })
  await footer('© {year} Met een verlopen token')
  await page.waitForTimeout(500)
  expect(await frame.locator('footer.site-footer').textContent()).not.toContain('Met een verlopen token')
  // A renewed token (here the original, still valid): updates work again, without reloading.
  await send({ type: 'token', token: new URL(preview).searchParams.get('token')! })
  await footer('© {year} Met een vernieuwd token')
  await expect(frame.locator('footer.site-footer')).toContainText('Met een vernieuwd token')
})

test('shows the unsaved header and footer of the layout editor in the preview (decision 0013)', async ({ page }) => {
  const { api, preview } = JSON.parse(readFileSync(PREVIEW_FILE, 'utf8')) as { api: string, preview: string }
  await openEditorStandIn(page, api)
  await page.evaluate(async (src) => {
    const ready = new Promise<void>(resolve => window.addEventListener('message', (event) => {
      if (event.data?.type === 'ready') resolve()
    }))
    const frame = document.createElement('iframe')
    frame.src = src
    frame.style.width = '1000px'
    frame.style.height = '600px'
    document.body.append(frame)
    await ready
  }, preview)
  const frame = page.frames().find(candidate => candidate.url().includes('/preview'))!
  const send = (message: Record<string, unknown>) => page.evaluate(({ message, origin }) => {
    document.querySelector('iframe')!.contentWindow!.postMessage({ source: 'shade', v: 1, ...message }, origin)
  }, { message, origin: new URL(preview).origin })

  await send({ type: 'layout', footer: { columns: [], social: [], copyright: '© {year} Live voettekst' } })
  await expect(frame.locator('footer.site-footer')).toContainText('Live voettekst')
  await send({ type: 'layout', navigation: { items: [{ label: 'Nieuw menu-item', link: { kind: 'url', url: '/nieuws', newTab: false }, children: [] }], cta: null } })
  await expect(frame.locator('header.site-header')).toContainText('Nieuw menu-item')
  // The page itself is untouched.
  await expect(frame.locator('main')).not.toBeEmpty()
})

test('shows the current year in the footer, also when the site was built last year', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2031-01-02T10:00:00Z'))
  await page.goto('/')
  await expect(page.locator('footer.site-footer')).toContainText('© 2031 Voorbeeld')
})

test('follows the theme editor in the preview', async ({ page }) => {
  const { api, preview } = JSON.parse(readFileSync(PREVIEW_FILE, 'utf8')) as { api: string, preview: string }
  // Host the preview like the admin does: an iframe on the admin's origin, talking through the bridge.
  await openEditorStandIn(page, api)
  await page.evaluate(async (src) => {
    const ready = new Promise<void>(resolve => window.addEventListener('message', (event) => {
      if (event.data?.type === 'ready') resolve()
    }))
    const frame = document.createElement('iframe')
    frame.src = src
    frame.style.width = '1000px'
    frame.style.height = '600px'
    document.body.append(frame)
    await ready
    frame.contentWindow!.postMessage({
      source: 'shade',
      v: 1,
      type: 'theme',
      theme: {
        colors: { primary: '#dc2626', primaryContrast: '#ffffff', secondary: '#0f172a', accent: '#f59e0b', background: '#ffffff', surface: '#f8fafc', text: '#0f172a', muted: '#64748b', border: '#e2e8f0' },
        fonts: { heading: 'Georgia, serif', body: 'system-ui, sans-serif', mono: 'monospace' },
        typeScale: { base: 18, ratio: 1.2 },
        spacingUnit: 4,
        radius: 0,
        containerWidth: 1000
      }
    }, new URL(src).origin)
  }, preview)

  const frame = page.frames().find(candidate => candidate.url().includes('/preview'))!
  await expect.poll(() => frame.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim())).toBe('#dc2626')
  expect(await frame.evaluate(() => getComputedStyle(document.querySelector('h1')!).fontFamily)).toContain('Georgia')

})

test('a visitor signs up, signs in and out on the account page', async ({ page }) => {
  const { visitor } = JSON.parse(readFileSync(PREVIEW_FILE, 'utf8')) as { visitor: { email: string, password: string } }
  await page.goto('/account')
  await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()

  // Signing up asks to confirm the address first.
  const signUp = page.locator('form[data-form="sign-up"]')
  await signUp.getByLabel('Naam').fill('Bob Jansen')
  await signUp.getByLabel('E-mail').fill(`bob-${Date.now()}@voorbeeld.test`)
  await signUp.getByLabel('Wachtwoord').fill('een-lang-wachtwoord')
  await signUp.getByRole('button', { name: 'Account maken' }).click()
  await expect(page.getByRole('status')).toContainText('bevestigen')

  // A wrong password is refused; the right one signs in, and the session lasts a reload.
  const signIn = page.locator('form[data-form="sign-in"]')
  await signIn.getByLabel('E-mail').fill(visitor.email)
  await signIn.getByLabel('Wachtwoord').fill('niet-het-wachtwoord')
  await signIn.getByRole('button', { name: 'Inloggen' }).click()
  await expect(page.getByRole('status')).toContainText('klopt niet')
  await signIn.getByLabel('Wachtwoord').fill(visitor.password)
  await signIn.getByRole('button', { name: 'Inloggen' }).click()
  await expect(page.getByText('Ingelogd als')).toContainText('Ann de Vries')
  await page.reload()
  await expect(page.getByText('Ingelogd als')).toContainText('Ann de Vries')

  // Their own data, as a file: their account, and nobody else's.
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Mijn gegevens downloaden' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('my-data.json')
  const data = JSON.parse(readFileSync(await file.path(), 'utf8')) as { email: string, kinds: { key: string }[] }
  expect(data.email).toBe(visitor.email.toLowerCase())
  expect(data.kinds.map(kind => kind.key)).toContain('user-account')


  await page.goto('/account')
  await page.getByRole('button', { name: 'Uitloggen' }).click()
  await expect(page.getByRole('heading', { name: 'Inloggen' })).toBeVisible()
})

test('the account page keeps the token of a link off the address bar (SHADE decision 0006)', async ({ page }) => {
  // A reset link carries its token in the fragment: the page shows the form, takes the token off the address bar and
  // posts it in the body. This one is not a real token, so the API refuses it.
  await page.goto('/account#reset=not-a-real-reset-token')
  await expect(page.getByRole('heading', { name: 'Nieuw wachtwoord' })).toBeVisible()
  expect(new URL(page.url()).hash).toBe('')
  const posted = page.waitForRequest(request => request.url().endsWith('/api/v1/user/auth/reset-password'))
  await page.locator('form[data-form="reset"]').getByLabel('Nieuw wachtwoord').fill('een-nieuw-wachtwoord')
  await page.getByRole('button', { name: 'Wachtwoord opslaan' }).click()
  const request = await posted
  expect(new URL(request.url()).search).toBe('')
  expect(request.postDataJSON()).toEqual({ token: 'not-a-real-reset-token', newPassword: 'een-nieuw-wachtwoord' })
  await expect(page.getByRole('status')).toContainText('werkt niet meer')

  // A reset link of before, with the token in the query string: taken off at once, and it no longer works.
  await page.goto('/account?token=an-old-reset-token')
  await expect(page.getByRole('status')).toContainText('werkt niet meer')
  expect(new URL(page.url()).search).toBe('')
})

test('sends old addresses on', async ({ page }) => {
  await page.goto('/team')
  await expect(page).toHaveURL(/\/over-ons$/)
  await expect(page).toHaveTitle('Over ons · Voorbeeld')
  // The build also writes the redirect for Caddy, which answers it with a real 301 (astro preview here has no Caddy).
  const rules = await (await page.request.get('/redirects.caddy')).text()
  const name = /(@redirect\d+) path \/team \/team\//.exec(rules)?.[1]
  expect(name).toBeTruthy()
  expect(rules).toContain(`redir ${name} /over-ons 301`)
})

test('sends old addresses with unusual characters on', async ({ page }) => {
  await page.goto('/caf%C3%A9')
  await expect(page).toHaveURL(/\/over-ons$/)
  const rules = await (await page.request.get('/redirects.caddy')).text()
  expect(rules).toContain(' path /café /café/')
})

test('shows the editable not-found page for unknown paths', async ({ page }) => {
  const response = await page.goto('/bestaat-niet')
  expect(response?.status()).toBe(404)
  await expect(page.getByText('Deze pagina is verhuisd of bestaat niet meer.')).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  for (const file of ['/sitemap-nl.xml', '/sitemap-en.xml']) expect(await (await page.request.get(file)).text()).not.toContain('/404')
})

test('renders the head part of a plugin that is on in every page (decision 0009)', async ({ page }) => {
  // The test-consent fixture's site part has only a head part; the plugin is on.
  await page.goto('/')
  await expect(page.locator('head meta[name="shade-test-head"]')).toHaveAttribute('content', 'nl')
  await page.goto('/en')
  await expect(page.locator('head meta[name="shade-test-head"]')).toHaveAttribute('content', 'en')
})

test('consent banner: asks before anything that needs consent, and keeps the choice in the browser', async ({ page }) => {
  await page.goto('/')
  const banner = page.getByRole('region', { name: 'Jouw privacy' })
  await expect(banner).toBeVisible()
  const box = banner.getByRole('checkbox', { name: /Testinsluitingen/ })
  await expect(box).not.toBeChecked()
  expect(await page.evaluate(() => (window as unknown as { shadeConsent: { has: (key: string) => boolean } }).shadeConsent.has('test-consent.embed'))).toBe(false)

  // Allowing it tells the page's scripts at once, and is kept in the browser only.
  const granted = page.evaluate(() => new Promise<string[]>(resolve => document.addEventListener('shade:consent', event => resolve((event as CustomEvent<{ granted: string[] }>).detail.granted), { once: true })))
  await box.check()
  await banner.getByRole('button', { name: 'Keuze opslaan' }).click()
  expect(await granted).toEqual(['test-consent.embed'])
  await expect(banner).toBeHidden()
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('shade-consent')))!)).toMatchObject({ asked: ['test-consent.embed'], granted: ['test-consent.embed'] })

  // The next page does not ask again; Privacy settings reopens it with the choice, and Only necessary takes it back.
  await page.reload()
  await expect(banner).toBeHidden()
  expect(await page.evaluate(() => (window as unknown as { shadeConsent: { has: (key: string) => boolean } }).shadeConsent.has('test-consent.embed'))).toBe(true)
  await page.getByRole('button', { name: 'Privacy-instellingen' }).click()
  await expect(box).toBeChecked()
  await banner.getByRole('button', { name: 'Alleen noodzakelijk' }).click()
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('shade-consent')))!).granted).toEqual([])

  // In English on English pages.
  await page.evaluate(() => localStorage.removeItem('shade-consent'))
  await page.goto('/en')
  const english = page.getByRole('region', { name: 'Your privacy' })
  await expect(english.getByRole('checkbox', { name: /Test embeds/ })).toBeVisible()
  await expect(english.getByRole('button', { name: 'Allow all' })).toBeVisible()
})

test('serves the web fonts of the theme from the site itself', async ({ page }) => {
  await page.goto('/')
  const css = await page.evaluate(() => [...document.querySelectorAll('style')].map(style => style.textContent).join(''))
  const url = /@font-face\{font-family:"Voorbeeld Sans";src:url\("([^"]+)"\) format\("woff2"\);font-weight:100 900/.exec(css)?.[1]
  expect(url).toMatch(/^\/media\/.+\.woff2$/)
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

