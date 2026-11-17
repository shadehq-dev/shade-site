// @ts-check
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import node from '@astrojs/node'
import { shade } from '@shadestack/astro/integration'
import { loadBuildEnv } from './src/lib/build-env.ts'
import { markBuild, siteRelease } from './src/lib/release.ts'

// Local builds read this repository's .env, and the site's settings (never SHADE's secrets) from SHADE's .env next to
// it in the SHADE workspace. Coolify sets real env vars in production.
loadBuildEnv(process.env)

// This build's release (error-forwarding plan ER1): in every page's error reports (layouts/Base.astro), and marked on
// the error server once the build is done. Set here, once, so every page of the build carries the same one.
const startedAt = new Date()
process.env.SITE_RELEASE = siteRelease(process.env, startedAt)

/**
 * When the build is done: SHADE is told its release. Never fails the build.
 * @type {import('astro').AstroIntegration}
 */
const releaseMarker = {
  name: 'shade-site-release',
  hooks: {
    'astro:build:done': async ({ logger }) => {
      const release = process.env.SITE_RELEASE ?? ''
      const result = await markBuild({ apiUrl: process.env.SHADE_API_URL, token: process.env.SHADE_API_TOKEN, release, startedAt, finishedAt: new Date() })
      logger.info(`release ${release}: ${result === 'sent' ? 'marked' : `not marked (${result})`}`)
    }
  }
}

// Plugin folders in development mode (SHADE_DEV_PLUGINS: comma-separated, relative to SHADE's repository as SHADE
// reads them, decision 0007); in the SHADE workspace SHADE is `shade/` next to this site.
const repository = fileURLToPath(new URL('../shade/', import.meta.url))
const devPlugins = (process.env.SHADE_DEV_PLUGINS ?? '').split(',').map(part => part.trim()).filter(Boolean).map(part => resolve(repository, part))

export default defineConfig({
  // No `site`: the shade() integration takes it from SHADE's Site URL setting (decision 0017).
  // The site runner builds each version into a folder of its own (runner/runner.mjs).
  ...(process.env.SITE_OUT_DIR ? { outDir: process.env.SITE_OUT_DIR } : {}),
  // Every page is prerendered; only routes with `export const prerender = false` (the preview) run on the server.
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  // SHADE (decision 0017): its environment, the site parts of server packages, media copied into the build, the
  // search index and a Content-Security-Policy in every page.
  integrations: [shade({ devPlugins }), releaseMarker]
})
