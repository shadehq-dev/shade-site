import { readdir, readFile, rm } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

/**
 * The site's source maps (error-forwarding plan ER2). The build makes hidden ones (Vite's `sourcemap: 'hidden'`: no
 * reference to them in the scripts), sends each script with its map to SHADE once the build is marked
 * (`POST /api/packages/error-forwarding/builds/source-maps`, with the build token), and then deletes every map from the
 * build, so the site never serves one: an error's stack reads as the source on the error server, not on the site.
 */

/** Gzipped then base64, at most this many characters each: what the plugin's route takes in SHADE's 1 MB body. */
export const MAX_ENCODED = 450_000

export interface BuiltScript {
  /** Its path on the site: `/_astro/index.B1c2.js`. */
  path: string
  script: string
  map: string
}

/** Every file under `dir`, recursively. */
async function filesUnder(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true })
  return entries.filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name))
}

/** The scripts of the site's client build (`dir`) that have a map beside them. */
export async function builtScripts(dir: string): Promise<BuiltScript[]> {
  const files = new Set(await filesUnder(dir))
  return [...files]
    .filter(file => /\.m?js\.map$/.test(file) && files.has(file.slice(0, -'.map'.length)))
    .map(map => ({ path: `/${relative(dir, map.slice(0, -'.map'.length)).split(sep).join('/')}`, script: map.slice(0, -'.map'.length), map }))
    .sort((a, b) => a.path.localeCompare(b.path))
}

export interface UploadOptions {
  apiUrl: string
  token: string
  release: string
  scripts: readonly BuiltScript[]
  fetch?: typeof fetch
}

/** How the upload went: how many went, were too large, or SHADE refused (its first refusal's status). */
export interface UploadResult {
  sent: number
  tooLarge: string[]
  refused: string | null
}

/** Sends each script with its map, one a request. Stops at SHADE's first refusal. Never throws. */
export async function uploadSourceMaps(options: UploadOptions): Promise<UploadResult> {
  const result: UploadResult = { sent: 0, tooLarge: [], refused: null }
  const url = `${options.apiUrl.replace(/\/+$/, '')}/api/packages/error-forwarding/builds/source-maps`
  for (const built of options.scripts) {
    const [source, map] = await Promise.all([readFile(built.script), readFile(built.map)])
    const encoded = { source: gzipSync(source).toString('base64'), map: gzipSync(map).toString('base64') }
    if (encoded.source.length > MAX_ENCODED || encoded.map.length > MAX_ENCODED) {
      result.tooLarge.push(built.path)
      continue
    }
    try {
      const response = await (options.fetch ?? fetch)(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${options.token}` },
        body: JSON.stringify({ release: options.release, path: built.path, ...encoded }),
        signal: AbortSignal.timeout(60_000)
      })
      if (!response.ok) {
        result.refused = `${built.path}: ${response.status}`
        return result
      }
      result.sent++
    } catch (error) {
      result.refused = `${built.path}: ${error instanceof Error ? error.message : String(error)}`
      return result
    }
  }
  return result
}

/** Deletes every source map under `dir` (the whole build: client and server); how many. Throws if one stays. */
export async function removeSourceMaps(dir: string): Promise<number> {
  const maps = (await filesUnder(dir)).filter(file => file.endsWith('.map'))
  await Promise.all(maps.map(file => rm(file)))
  return maps.length
}
