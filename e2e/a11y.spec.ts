import { expect, test } from '@playwright/test'
import { expectAccessible } from '@shadestack/e2e/a11y'

// Every kind of page the site has (decision 0016: visitor pages target WCAG 2.1 AA).
// The consent banner is open on each of them (the test-consent plugin is on and nothing was chosen yet).
const paths = ['/', '/over-ons', '/en', '/nieuws', '/zoeken', '/account', '/en/account', '/sign-up', '/reset-password', '/bestaat-niet', '/en/404']

for (const path of paths) {
  test(`${path} meets WCAG 2.1 AA`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await expectAccessible(page)
  })
}

test('the phone menu, opened, meets WCAG 2.1 AA', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('navigation', { name: 'Hoofdmenu' }).getByRole('link', { name: 'Over ons' })).toBeVisible()
  await expectAccessible(page)
})

// What the pages above have, checked to still be there, so the runs above keep covering it.
test('the consent banner meets WCAG 2.1 AA', async ({ page }) => {
  await page.goto('/over-ons')
  await expect(page.getByRole('region', { name: 'Jouw privacy' })).toBeVisible()
  await expectAccessible(page)
})

test('the header dropdown, opened, meets WCAG 2.1 AA', async ({ page }) => {
  await page.goto('/')
  const menu = page.getByRole('navigation', { name: 'Hoofdmenu' })
  await menu.locator('summary', { hasText: 'Meer' }).click()
  await expect(menu.getByRole('link', { name: 'Zoeken' })).toBeVisible()
  await expectAccessible(page)
})

// Colours are chosen per mode (decision 0016): the dark mode's are checked too.
test('the home and a content page, in dark mode, meet WCAG 2.1 AA', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  for (const path of ['/', '/over-ons']) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await expectAccessible(page)
  }
})
