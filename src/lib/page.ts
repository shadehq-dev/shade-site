import { SHADE_API_TOKEN, SHADE_API_URL } from 'astro:env/server'
import { resolvePage } from '@shadestack/astro/tree'
import type { PublishedMedia, PublishedPage } from '@shadestack/core/schema'
import { getSiteData } from './shade'

/*
 * A page built from elements (editor plan C3): its node tree resolved by `@shadestack/render`, as the live site, the
 * preview and the editor's canvas show it, and the site's styles as the last publish compiled them (decision 0015).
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

/**
 * `tree` (the page's own, or the editor's unsaved one) resolved in the page's language, its images from the page's
 * media and its local styles' markers. `edit` marks every element with its node and local style key, for the canvas
 * (decision 0021).
 */
export async function renderPage(page: PublishedPage, options: { tree?: unknown, edit?: boolean } = {}) {
  const site = await getSiteData(page.locale)
  const result = resolvePage({
    tree: options.tree ?? page.tree,
    treeId: page.id,
    // The nodes with local styles get their `data-shade-style` key for the compiled CSS (decision 0015).
    localStyles: { [page.id]: Object.fromEntries(page.localStyles.map(nodeId => [nodeId, true])) },
    locale: page.locale,
    defaultLocale: site.settings.languages.default,
    media: (id) => {
      const media = page.media[id]
      return media ? mediaFile(media) : undefined
    },
    ...(options.edit ? { edit: true } : {})
  })
  return { site, result }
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
 * them (no `<`, no at-rule but its queries), so they are written into the page as they are.
 */
export function siteStyles(): Promise<string> {
  styles ??= fetch(`${SHADE_API_URL.replace(/\/+$/, '')}/api/v1/content/website/styles.css`, { headers: { authorization: `Bearer ${SHADE_API_TOKEN}` } })
    .then(response => (response.ok ? response.text() : ''))
  return styles
}
