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
 */
export function getSiteData(locale?: string): Promise<SiteData> {
  const key = locale ?? ''
  if (!sites.has(key)) {
    sites.set(key, shade.site(locale).catch((error: unknown) => {
      if (locale && error instanceof ShadeApiError && error.status === 404) return getSiteData()
      sites.delete(key)
      throw error
    }))
  }
  return sites.get(key)!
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
