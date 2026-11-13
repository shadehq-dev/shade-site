import { SHADE_API_TOKEN, SHADE_API_URL } from 'astro:env/server'
import { createSiteClient, type SiteData } from '@shadestack/client/render'
import { ShadeApiError } from '@shadestack/core/sdk'

/** The site's read client: core's content API and the website plugin's pages. */
export const shade = createSiteClient({ baseUrl: SHADE_API_URL, token: SHADE_API_TOKEN })

const sites = new Map<string, Promise<SiteData>>()

/**
 * Site data (settings, theme, navigation, footer) in a language, fetched once per build and language. A language
 * the site does not show (a hidden one in preview) gets the default language's. A failed read is not kept: the dev
 * server's next page asks again (one read while SHADE was still starting otherwise failed every page until a restart).
 * `fresh` (the server-rendered preview, whose Node server outlives publishes) reads again every time and keeps nothing.
 */
export function getSiteData(locale?: string, options: { fresh?: boolean } = {}): Promise<SiteData> {
  const key = locale ?? ''
  if (options.fresh) return readSite(locale, options)
  if (!sites.has(key)) {
    const read = readSite(locale, options)
    sites.set(key, read)
    // Forget a failed read, unless a later one already took its place.
    read.catch(() => {
      if (sites.get(key) === read) sites.delete(key)
    })
  }
  return sites.get(key)!
}

function readSite(locale: string | undefined, options: { fresh?: boolean }): Promise<SiteData> {
  return shade.site(locale).catch((error: unknown) => {
    if (locale && error instanceof ShadeApiError && error.status === 404) return getSiteData(undefined, options)
    throw error
  })
}

/**
 * The not-found page's entries in every language: the published page whose default-language slug is `404`, found by
 * its id, so a translated slug (`/en/not-found`) still counts as the not-found page (known issue 3.7).
 */
export async function notFoundPages(): Promise<Awaited<ReturnType<typeof shade.pages>>> {
  const [pages, site] = await Promise.all([shade.pages(), getSiteData()])
  const id = pages.find(page => page.slug === '404' && page.locale === site.settings.languages.default)?.id
  return id ? pages.filter(page => page.id === id) : []
}
