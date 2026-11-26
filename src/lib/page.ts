import { SHADE_API_TOKEN, SHADE_API_URL, SHADE_ISLAND_SECRET } from 'astro:env/server'
import { ShadeApiError } from '@shadestack/core/sdk'
import { deferServerIslands } from '@shadestack/client/islands'
import { defaultLayout as layoutIn, fontFacesCss, renderPublishedPage, renderPublishedPart, type Layout, type PageRenderContext, type PageRenderOptions, type PublishedPage, type PublishedPart, themeToCss } from '@shadestack/client/render'
import type { RenderResult } from '@shadestack/render'
import { getSiteData, shade } from './shade.ts'

/*
 * A page built from elements (editor plan C3): its node tree resolved by `@shadestack/render`, as the live site, the
 * preview and the editor's canvas show it, and the site's styles as the last publish compiled them (decision 0015).
 * What it is given (its fields, the site, the items of the data sources its loops name) is
 * `@shadestack/client/render`'s, the same for every framework's site; here it reads with this site's client and its
 * site data, fetched once per build and language.
 */

export type { Layout }

/**
 * Whether a failed read only means the site has none of it (a site without the website plugin has no layout and no
 * styles: SHADE answers 404). Any other failure is SHADE being unreachable or failing.
 */
export function isNone(error: unknown): boolean {
  return error instanceof ShadeApiError && error.status === 404
}

/**
 * Rethrows the first failure that is not a 404. A build reads SHADE for the styles, the items of the data sources
 * and the header and footer: if a read failed, the build must fail (the runner then keeps the previous build), not
 * ship pages without them.
 */
function failOnRead(failures: unknown[]): void {
  const failed = failures.find(error => !isNone(error))
  if (failed !== undefined) throw failed
}

/**
 * How a page is read: `preview` (the server-rendered preview and the editor's canvas) reads the site data fresh on
 * every request, since its server outlives publishes, and keeps going without what could not be read; a build
 * (the default) fails on a read that failed.
 */
export interface ReadOptions {
  preview?: boolean
}

/** What a page is rendered with: this site's client and its site data, read fresh for a preview. */
function contextFor(preview: boolean): PageRenderContext {
  return { client: shade, site: locale => getSiteData(locale, { fresh: preview }) }
}

/**
 * A prerendered page's per-visitor parts sealed for the island route (`src/pages/shade-island.ts`) when the build has
 * `SHADE_ISLAND_SECRET`: on a static host the pages ask the site's Node server on the instance for them, at
 * `SHADE_ISLAND_URL` (plan FK1), so no visitor's cookie or personal data reaches the host. Without the secret they stay
 * Astro's `server:defer`, for the site's Node server behind its Caddy.
 */
async function sealIslands<T extends { result: RenderResult }>(rendered: T, deferIslands: boolean | undefined): Promise<T> {
  if (!deferIslands || !SHADE_ISLAND_SECRET) return rendered
  return { ...rendered, result: await deferServerIslands(rendered.result, { SHADE_ISLAND_SECRET }) }
}

/**
 * `tree` (the page's own, or the editor's unsaved one) resolved in the page's language. `edit` marks every element for
 * the canvas (decision website:0002); `deferIslands` (a prerendered page) leaves its per-visitor parts (server islands) to
 * render per request, for whoever asks (`ShadeTree` with `accountApi`); otherwise they render for nobody. A build fails on
 * a data source that could not be read; a preview renders it empty (`strict`).
 */
export async function renderPage(page: PublishedPage, options: PageRenderOptions & ReadOptions = {}) {
  const { preview = false, ...render } = options
  return sealIslands(await renderPublishedPage(page, contextFor(preview), { ...render, strict: !preview }), render.deferIslands)
}

/** A header or footer resolved as the page around it is, or null for none; `deferIslands` as `renderPage`'s. */
export async function renderPart(part: PublishedPart | null | undefined, layout: Layout, options: Pick<PageRenderOptions, 'deferIslands'> & ReadOptions = {}) {
  const { preview = false, ...render } = options
  const rendered = await renderPublishedPart(part, layout, contextFor(preview), { ...render, strict: !preview })
  return rendered && sealIslands(rendered, render.deferIslands)
}

/**
 * The default header and footer in a language, for the site's own pages; none when the website plugin gives none (404).
 * A build fails when the read fails otherwise.
 */
export async function defaultLayout(locale: string, alternates: Record<string, string> = {}, options: ReadOptions = {}): Promise<Layout> {
  const failures: unknown[] = []
  const client = {
    layout: (language?: string) => shade.layout(language).catch((error: unknown) => {
      failures.push(error)
      throw error
    })
  }
  const layout = await layoutIn(client, locale, alternates)
  if (!options.preview) failOnRead(failures)
  return layout
}

let styles: Promise<string> | undefined

/**
 * The site's styles (decision 0015) as the last publish compiled them, fetched once per build (every page and the
 * styles file must agree). The compiler checked them (no `<`, no at-rule but its queries), so they are written into
 * the page as they are. A site without styles (404) gives none. Any other failed read is not kept, like the site data
 * (lib/shade.ts), and fails the build; a `preview` (server-rendered, outliving publishes) reads fresh every time and
 * shows the page without styles instead.
 */
export function siteStyles(options: ReadOptions = {}): Promise<string> {
  const read = () => fetch(`${SHADE_API_URL.replace(/\/+$/, '')}/api/v1/content/website/styles.css`, { headers: { authorization: `Bearer ${SHADE_API_TOKEN}` } })
    .then(response => response.ok ? response.text() : response.status === 404 ? '' : Promise.reject(new Error(`SHADE answered ${response.status} for the site's styles`)))
  if (options.preview) return read().catch(() => '')
  const kept = styles ??= read()
  kept.catch(() => {
    if (styles === kept) styles = undefined
  })
  return kept
}

/**
 * The site's styles file (`pages/styles/[hash].css.ts`), one every page links: the theme's web fonts and variables
 * (written once, here: the compiled styles leave them out), then the styles the last publish compiled. None for a site
 * without either. Read once per build, as `siteStyles` is.
 */
export async function stylesFileCss(): Promise<string> {
  const [site, styles] = await Promise.all([getSiteData(), siteStyles()])
  return (site.theme ? fontFacesCss(site.fontFaces ?? []) + themeToCss(site.theme) : '') + styles
}
