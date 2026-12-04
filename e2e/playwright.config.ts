import { siteE2eConfig } from '@shadestack/e2e/module-config'

// This site, built against SHADE's test instance with its generic content (SHADE's e2e/module-config.ts): its pages,
// navigation, footer, theme and redirects are the website plugin's (decision 0012), installed from the SHADE
// workspace's plugins/website with its e2e/site-seed.ts, and so is the editorial plugin (preview.spec.ts previews a
// release). SITE_IMAGES=1 also builds this repository's Docker images and checks their Caddy (caddy.spec.ts).
// cloudflare.spec.ts runs only against the Worker (cloudflare.config.ts, `pnpm test:e2e:cloudflare`).
export default { ...siteE2eConfig(new URL('..', import.meta.url), { plugins: [new URL('../../plugins/website', import.meta.url), new URL('../../plugins/editorial', import.meta.url)] }), testIgnore: ['cloudflare.spec.ts'] }
