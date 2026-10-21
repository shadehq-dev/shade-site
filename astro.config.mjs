// @ts-check
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import node from '@astrojs/node'
import { shade } from '@shadestack/astro/integration'
import { loadBuildEnv } from './src/lib/build-env.ts'

// Local builds read this repository's .env, and the site's settings (never SHADE's secrets) from SHADE's .env next to
// it in the SHADE workspace. Coolify sets real env vars in production.
loadBuildEnv(process.env)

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
  // SHADE (decision 0017): its environment, the blocks of installed plugin packages, media copied into the build, the
  // search index and a Content-Security-Policy in every page.
  integrations: [shade({ devPlugins })]
})
