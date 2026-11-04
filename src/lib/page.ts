import { SHADE_API_TOKEN, SHADE_API_URL } from 'astro:env/server'
import { defaultLayout as layoutIn, renderPublishedPage, renderPublishedPart, type Layout, type PageRenderOptions } from '@shadestack/client/render'
import type { PublishedPage, PublishedPart } from '@shadestack/core/schema'
import { getSiteData, shade } from './shade'

/*
 * A page built from elements (editor plan C3): its node tree resolved by `@shadestack/render`, as the live site, the
 * preview and the editor's canvas show it, and the site's styles as the last publish compiled them (decision 0015).
 * What it is given (its fields, the site, the items of the data sources its loops name) is
 * `@shadestack/client/render`'s, the same for every framework's site; here it reads with this site's client and its
 * site data, fetched once per build and language.
 */

export type { Layout }

const context = { client: shade, site: getSiteData }

/**
 * `tree` (the page's own, or the editor's unsaved one) resolved in the page's language. `edit` marks every element for
 * the canvas (decision 0021); `deferIslands` (a prerendered page) leaves its per-visitor parts (server islands) to
 * render per request, for whoever asks (`ShadeTree` with `userApi`); otherwise they render for nobody.
 */
export function renderPage(page: PublishedPage, options: PageRenderOptions = {}) {
  return renderPublishedPage(page, context, options)
}

/** A header or footer resolved as the page around it is, or null for none; `deferIslands` as `renderPage`'s. */
export function renderPart(part: PublishedPart | null | undefined, layout: Layout, options: Pick<PageRenderOptions, 'deferIslands'> = {}) {
  return renderPublishedPart(part, layout, context, options)
}

/** The default header and footer in a language, for the site's own pages; none when the website plugin gives none. */
export function defaultLayout(locale: string, alternates: Record<string, string> = {}): Promise<Layout> {
  return layoutIn(shade, locale, alternates)
}

let styles: Promise<string> | undefined

/**
 * The site's styles (decision 0015) as the last publish compiled them, fetched once per build. The compiler checked
 * them (no `<`, no at-rule but its queries), so they are written into the page as they are. A failed read gives no
 * styles for that page and is not kept, like the site data (lib/shade.ts).
 */
export function siteStyles(): Promise<string> {
  const forget = () => { styles = undefined; return '' }
  styles ??= fetch(`${SHADE_API_URL.replace(/\/+$/, '')}/api/v1/content/website/styles.css`, { headers: { authorization: `Bearer ${SHADE_API_TOKEN}` } })
    .then(response => (response.ok ? response.text() : forget()), forget)
  return styles
}
