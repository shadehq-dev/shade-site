import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

/**
 * What a local build may take from SHADE's `.env` next to it in the SHADE workspace: the site's own settings only.
 * Never SHADE's secrets (APP_SECRET, DATABASE_URL, the storage keys, a plugin signing key): the build runs plugin site
 * code fetched from the CMS, and that code sees `process.env`.
 */
export const FROM_SHADE_ENV = ['SHADE_API_URL', 'SHADE_API_TOKEN', 'SHADE_MEDIA_BASE_URL', 'SHADE_VISITOR_URL', 'SHADE_DEV_PLUGINS', 'ASTRO_KEY'] as const

/**
 * Fills `env` for a local build: this repository's `.env` (all of it: it is the site's own), then the site's
 * settings from SHADE's `.env`. Variables that are already set win, so a build can be pointed elsewhere from the
 * command line; in production Coolify sets them and neither file exists.
 */
export function loadBuildEnv(env: NodeJS.ProcessEnv, read: (file: string) => string = file => readFileSync(file, 'utf8')): void {
  const files: [string, readonly string[] | null][] = [['.env', null], ['../shade/.env', FROM_SHADE_ENV]]
  for (const [file, only] of files) {
    let values: Record<string, string | undefined>
    try {
      values = parseEnv(read(file))
    } catch {
      // No such file: the next one, or the environment as it is.
      continue
    }
    for (const [name, value] of Object.entries(values)) {
      if (only && !only.includes(name)) continue
      env[name] ??= value
    }
  }
}
