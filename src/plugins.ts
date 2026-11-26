/**
 * The site parts of the server packages installed on SHADE, fetched before the build (`virtual:shade/plugin-sites`,
 * roadmap 15.3). Parts of plugins that are off never reach a page: the layout renders only the heads of plugins that
 * are on.
 */
import { pluginSites } from 'virtual:shade/plugin-sites'

/** The plugins' head parts (decision 0012): rendered in every page's `<head>` by the layout, for the plugins that are on. */
export const pluginHeads = pluginSites.flatMap(site => (site.head ? [{ name: site.name, head: site.head }] : []))
