import { SHADE_API_TOKEN, SHADE_API_URL } from 'astro:env/server'
import { interactionNodes, pageSources, resolvePage, sourceKey } from '@shadestack/astro/tree'
import { sourceItemValue, type DataItem, type PublishedMedia, type PublishedPage, type PublishedPart } from '@shadestack/core/schema'
import { pageLanguages } from './languages'
import { getSiteData, shade } from './shade'

/** A plain value the renderer reads: what the content API's JSON holds. */
type PlainValue = NonNullable<Parameters<typeof resolvePage>[0]['entry']>[string]

/*
 * A page built from elements (editor plan C3): its node tree resolved by `@shadestack/render`, as the live site, the
 * preview and the editor's canvas show it, and the site's styles as the last publish compiled them (decision 0015).
 * Its bindings read the page's own fields, the site and the items of the data sources its loops name (editor plan C4).
 */

/** A media library item as the renderer reads it (`MediaFile`): its address, size, alt text and other formats. */
export function mediaFile(media: PublishedMedia) {
  return {
    url: media.url,
    width: media.width,
    height: media.height,
    alt: media.alt,
    type: media.mime,
    variants: media.variants.map(variant => ({ url: variant.url, width: variant.width, type: `image/${variant.format}` }))
  }
}

type Components = NonNullable<Parameters<typeof resolvePage>[0]['components']>

/**
 * The library components a page uses (editor plan C5) as the renderer takes them: each with its own tree id
 * (`component-<name>`), which its local styles are keyed by.
 */
function componentsOf(page: PublishedPage): Components {
  return Object.fromEntries(Object.entries(page.components).map(([name, component]) => [name, {
    tree: component.tree,
    interface: component.interface as never,
    defaults: component.defaults as never,
    variants: component.variants as never,
    ...(component.defaultVariant ? { defaultVariant: component.defaultVariant } : {}),
    treeId: `component-${name}`
  }]))
}

/**
 * The items of every data source `tree` (and the components it uses) loops over, in the page's language, by `sourceKey`; a source that is gone (a
 * plugin switched off) gives none. Fetched before rendering, which is synchronous.
 */
async function sourcesOf(tree: unknown, components: Components, locale: string): Promise<Map<string, DataItem[]>> {
  const found = new Map<string, DataItem[]>()
  await Promise.all(pageSources(tree, components).map(async (source) => {
    try {
      found.set(sourceKey(source), (await shade.data(source.source, source.parameters ?? {}, locale)).items)
    } catch {
      found.set(sourceKey(source), [])
    }
  }))
  return found
}

/**
 * `tree` (the page's own, or the editor's unsaved one) resolved in the page's language, its images from the page's
 * media (and its items' media) and its local styles' markers. `edit` marks every element with its node and local style
 * key, for the canvas (decision 0021). The library components it uses render from the page (C5). `deferIslands` (a prerendered page) leaves its per-visitor parts (server
 * islands) to render per request, for whoever asks (`ShadeTree` with `userApi`); otherwise they render for nobody.
 */
export async function renderPage(page: PublishedPage, options: { tree?: unknown, edit?: boolean, deferIslands?: boolean } = {}) {
  const tree = options.tree ?? page.tree
  const components = componentsOf(page)
  // On the canvas, a component or a header or footer previewed alone: its tree is keyed by its own tree id.
  const treeId = page.part ?? (page.component ? `component-${page.component.name}` : page.id)
  const [site, sources] = await Promise.all([getSiteData(page.locale), sourcesOf(tree, components, page.locale)])
  const items = [...sources.values()].flat()
  const media = Object.assign({}, ...items.map(item => item.media), page.media) as Record<string, PublishedMedia>
  const links = Object.assign({}, ...items.map(item => item.links), page.links) as Record<string, string>
  const result = resolvePage({
    tree,
    treeId,
    components,
    ...(page.component ? { component: { name: page.component.name, props: page.component.props as Record<string, PlainValue> } } : {}),
    // The nodes with local styles get their `data-shade-style` key for the compiled CSS (decision 0015), the
    // components' by their own tree ids.
    localStyles: {
      [treeId]: Object.fromEntries(page.localStyles.map(nodeId => [nodeId, true])),
      ...Object.fromEntries(Object.entries(page.components).map(([name, component]) => [`component-${name}`, Object.fromEntries(component.localStyles.map(nodeId => [nodeId, true]))]))
    },
    // The nodes its interactions start from or animate (editor plan C7), as its last publish kept them; on the canvas
    // edit mode marks every element, for the editor's previews.
    interactionNodes: interactionNodes(page.interactions),
    entry: page.entry as Record<string, PlainValue>,
    site: { name: site.settings.siteName, url: site.settings.siteUrl },
    // The page in each language (editor plan C5c), for a language switcher; a form sent from it is kept with its id.
    page: { languages: pageLanguages(page) },
    pageId: page.id,
    sources: source => sources.get(sourceKey(source))?.map(item => sourceItemValue(item) as PlainValue),
    locale: page.locale,
    defaultLocale: site.settings.languages.default,
    timeZone: site.settings.timeZone,
    media: (id) => {
      const found = Object.hasOwn(media, id) ? media[id] : undefined
      return found ? mediaFile(found) : undefined
    },
    links: link => Object.hasOwn(links, link.id) ? links[link.id] + (link.anchor ? `#${link.anchor}` : '') : undefined,
    ...(options.edit ? { edit: true } : {}),
    ...(options.deferIslands ? { serverIslands: 'defer' as const } : {})
  })
  return { site, result }
}

/**
 * What a header and footer are rendered with (the site's header and footer as trees): a page's own (`PublishedPage`
 * carries them), or the defaults for the site's own pages (`shade.layout()`, the built-in not-found message). Its components, media
 * and links are theirs too; `alternates` gives the language switcher its addresses.
 */
export type Layout = Pick<PublishedPage, 'id' | 'locale' | 'components' | 'media' | 'links' | 'entry' | 'alternates'> & {
  header?: PublishedPart | null | undefined
  footer?: PublishedPart | null | undefined
}

/** The default header and footer in a language, for the site's own pages; none when the website plugin gives none. */
export async function defaultLayout(locale: string, alternates: Record<string, string> = {}): Promise<Layout> {
  const layout = await shade.layout(locale).catch(() => null)
  return { id: '', locale, entry: {}, alternates, components: layout?.components ?? {}, media: layout?.media ?? {}, links: layout?.links ?? {}, header: layout?.header ?? null, footer: layout?.footer ?? null }
}

/**
 * The interactions of a page and of the header and footer around it, as one (a page has one interactions script):
 * each one's list, an interaction that two of them carry (a component's, used in both) once. Null for none, or for a
 * copy that isn't interactions.
 */
export function allInteractions(...given: unknown[]): unknown {
  const seen = new Set<string>()
  const interactions: unknown[] = []
  let version: unknown = null
  for (const one of given) {
    const list = (one as { version?: unknown, interactions?: unknown } | null)?.interactions
    if (!Array.isArray(list)) continue
    version ??= (one as { version: unknown }).version
    for (const interaction of list as { tree?: unknown, id?: unknown }[]) {
      const key = JSON.stringify([interaction?.tree, interaction?.id])
      if (seen.has(key)) continue
      seen.add(key)
      interactions.push(interaction)
    }
  }
  return interactions.length ? { version, interactions } : null
}

/**
 * A header or footer resolved as the page around it is, under its own tree id (`part-<id>`) with its local styles,
 * or null for none. `deferIslands` as `renderPage`'s.
 */
export async function renderPart(part: PublishedPart | null | undefined, layout: Layout, options: { deferIslands?: boolean } = {}) {
  if (!part) return null
  const { result } = await renderPage({ ...layout, tree: part.tree, part: part.id, localStyles: part.localStyles, interactions: part.interactions } as PublishedPage, options)
  return { result, interactions: part.interactions }
}

/** Whether a page's tree has its own `h1`: one without gets the page's title as one, for screen readers. */
export function hasMainHeading(tree: unknown): boolean {
  const stack = [...((tree as { nodes?: unknown[] } | null)?.nodes ?? [])]
  while (stack.length) {
    const node = stack.pop() as { type?: string, tag?: string, children?: unknown[] } | null
    if (node?.type === 'element' && node.tag === 'h1') return true
    stack.push(...(node?.children ?? []))
  }
  return false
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
