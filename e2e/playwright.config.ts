import { siteE2eConfig } from '@shadestack/e2e/plugin-config'

// This site, built against SHADE's test instance with its generic content (SHADE's e2e/plugin-config.ts). SITE_IMAGES=1
// also builds this repository's Docker images and checks their Caddy (caddy.spec.ts).
export default siteE2eConfig(new URL('..', import.meta.url))
