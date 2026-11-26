// @ts-check
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import node from '@astrojs/node'
import { shade } from '@shadestack/astro/integration'
import { loadBuildEnv } from './src/lib/build-env.ts'
import { markBuild, siteRelease } from './src/lib/release.ts'
import { builtScripts, removeSourceMaps, uploadSourceMaps } from './src/lib/source-maps.ts'

// Local builds read this repository's .env, and the site's settings (never SHADE's secrets) from SHADE's .env next to
// it in the SHADE workspace. Coolify sets real env vars in production.
loadBuildEnv(process.env)

// This build's release (error-forwarding plan ER1): in every page's error reports (layouts/Base.astro), and marked on
// the error server once the build is done. Set here, once, so every page of the build carries the same one.
const startedAt = new Date()
process.env.SITE_RELEASE = siteRelease(process.env, startedAt)

/** The build's folder (client and server), known once Astro's config is done. */
let outDir = ''

/**
 * When the build is done: SHADE is told its release, then gets each script's hidden source map (plan ER2), and every
 * map is deleted from the build, so the site never serves one. What SHADE answers never fails the build; a map that
 * could not be deleted does.
 * @type {import('astro').AstroIntegration}
 */
const releaseMarker = {
  name: 'shade-site-release',
  hooks: {
    'astro:config:done': ({ config }) => {
      outDir = fileURLToPath(config.outDir)
    },
    'astro:build:done': async ({ dir, logger }) => {
      const release = process.env.SITE_RELEASE ?? ''
      const apiUrl = process.env.SHADE_API_URL
      const token = process.env.SHADE_API_TOKEN
      const result = await markBuild({ apiUrl, token, release, startedAt, finishedAt: new Date() })
      logger.info(`release ${release}: ${result === 'sent' ? 'marked' : `not marked (${result})`}`)
      if (result === 'sent' && apiUrl && token) {
        const scripts = await builtScripts(fileURLToPath(dir))
        const upload = await uploadSourceMaps({ apiUrl, token, release, scripts })
        logger.info(`source maps: ${upload.sent} of ${scripts.length} sent`)
        if (upload.tooLarge.length) logger.warn(`source maps too large to send: ${upload.tooLarge.join(', ')}`)
        if (upload.refused) logger.warn(`source maps stopped: ${upload.refused}`)
      }
      logger.info(`source maps removed from the build: ${await removeSourceMaps(outDir)}`)
    }
  }
}

// Plugin folders in development mode (SHADE_DEV_PLUGINS: comma-separated, relative to SHADE's repository as SHADE
// reads them, decision 0011); in the SHADE workspace SHADE is `shade/` next to this site.
const repository = fileURLToPath(new URL('../shade/', import.meta.url))
const devPlugins = (process.env.SHADE_DEV_PLUGINS ?? '').split(',').map(part => part.trim()).filter(Boolean).map(part => resolve(repository, part))

export default defineConfig({
  // No `site`: the shade() integration takes it from SHADE's Site URL setting (decision 0016).
  // The site runner builds each version into a folder of its own (runner/runner.mjs).
  ...(process.env.SITE_OUT_DIR ? { outDir: process.env.SITE_OUT_DIR } : {}),
  // Every page is prerendered; only routes with `export const prerender = false` (the preview) run on the server.
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  // SHADE (decision 0016): its environment, the site parts of server packages, media copied into the build, the
  // search index and a Content-Security-Policy in every page.
  integrations: [shade({ devPlugins }), releaseMarker],
  // Source maps for the error server only (plan ER2): no reference to them in the scripts, and deleted from the build
  // once sent (releaseMarker).
  vite: { build: { sourcemap: 'hidden' } }
})
