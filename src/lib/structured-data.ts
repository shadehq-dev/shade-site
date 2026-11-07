import type { PublishedSiteData } from '@shadestack/core/schema'

/*
 * The site's structured data (schema.org's JSON-LD): on every page, the website and the organisation behind it, from
 * the site's settings: its name in the page's language and its address. The settings hold no logo, so there is none.
 * The layout writes them through `headData` (`@shadestack/render`), which checks and escapes them.
 */

/** The WebSite and Organization objects for a page in `locale`. */
export function siteStructuredData(settings: Pick<PublishedSiteData['settings'], 'siteName' | 'siteUrl'>, locale: string): Record<string, string>[] {
  const url = `${settings.siteUrl}/`
  return [
    { '@context': 'https://schema.org', '@type': 'WebSite', 'name': settings.siteName, url, 'inLanguage': locale },
    { '@context': 'https://schema.org', '@type': 'Organization', 'name': settings.siteName, url }
  ]
}
