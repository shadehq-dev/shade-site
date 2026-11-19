import { afterEach, describe, expect, it, vi } from 'vitest'

// The middleware's virtual modules, as Astro gives them.
vi.mock('astro:middleware', () => ({ defineMiddleware: (handler: unknown) => handler }))
vi.mock('astro:env/server', () => ({ SHADE_API_URL: 'https://admin.example.org', SHADE_ACCOUNT_URL: '' }))

type Handler = (context: { url: URL }, next: () => Promise<Response>) => Promise<Response>
const { onRequest } = await import('../../src/middleware.ts') as unknown as { onRequest: Handler }

const page = () => new Response('<html><head><meta charset="utf-8"></head><body><p>Draft</p></body></html>', { headers: { 'content-type': 'text/html' } })
const policyOf = async (path: string) => (await onRequest({ url: new URL(path, 'https://site.example.org') }, async () => page())).headers.get('content-security-policy')

describe('the per-request pages\' Content-Security-Policy', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('gives the preview and the canvas the site\'s policy, with or without a trailing slash', async () => {
    vi.stubEnv('PROD', true)
    for (const path of ['/preview?token=a', '/preview/?token=a', '/preview/canvas?token=a', '/preview/canvas/?token=a', '/preview//?token=a']) {
      const policy = await policyOf(path)
      expect(policy, path).toContain('script-src \'self\'')
      expect(policy, path).toContain('frame-ancestors \'self\' https://admin.example.org')
    }
  })

  it('leaves the other pages and astro dev alone', async () => {
    vi.stubEnv('PROD', true)
    expect(await policyOf('/about')).toBeNull()
    expect(await policyOf('/previews')).toBeNull()
    vi.stubEnv('PROD', false)
    expect(await policyOf('/preview')).toBeNull()
  })
})
