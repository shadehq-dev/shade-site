import { siteE2eConfig } from '@shadestack/e2e/module-config'

// The site as it runs on Cloudflare (plan FK1): built for Cloudflare, its islands sealed and served by its Node server
// at its own address, the rest by its Worker on workerd (`wrangler dev`, no Cloudflare account). The site's own tests,
// plus cloudflare.spec.ts; the preview and the Caddy images are not part of a static host.
// The tests read it too (site.spec.ts: real redirects instead of Caddy's rules).
process.env.SITE_HOST = 'cloudflare'
const config = siteE2eConfig(new URL('..', import.meta.url), { plugins: [new URL('../../plugins/website', import.meta.url)], host: 'cloudflare' })
export default { ...config, testMatch: ['site.spec.ts', 'a11y.spec.ts', 'cloudflare.spec.ts'] }
