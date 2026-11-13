import { expect, test } from '@playwright/test'

// The site's own draft route (src/pages/preview.astro) and the policy its middleware gives it, on the built site.
// A valid draft needs a signed preview token of an entry; these checks are the route's answers without one.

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
