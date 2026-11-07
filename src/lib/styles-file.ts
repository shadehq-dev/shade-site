import { createHash } from 'node:crypto'

/**
 * The site's styles as a file of their own (decision 0015), shared by every page and cached by the browser: named by
 * what they hold (`/styles/<hash>.css`), so a publish that changes them changes the name, and the old name can be kept
 * for good (Caddyfile, Caddyfile.runner).
 */
export function stylesFilePath(css: string): string {
  return `/styles/${stylesHash(css)}.css`
}

/** The first 16 hex digits of the styles' SHA-256. */
export function stylesHash(css: string): string {
  return createHash('sha256').update(css).digest('hex').slice(0, 16)
}
