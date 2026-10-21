/**
 * Block components of the plugin packages installed on SHADE, fetched before the build
 * (`virtual:shade/plugin-sites`, roadmap 15.3). Blocks of plugins that are off never reach a page, because the API
 * only serves the enabled plugins' blocks.
 */
import { getBlock, registerBlock } from '@shadestack/core/blocks'
import { registerBlockComponents } from '@shadestack/astro/components'
import { pluginSites } from 'virtual:shade/plugin-sites'

registerBlockComponents(Object.assign({}, ...pluginSites.map(site => site.components)))
// Their definitions too: data blocks (a product grid) and personal blocks are resolved by the site like core's.
for (const definition of pluginSites.flatMap(site => site.blocks)) if (!getBlock(definition.type)) registerBlock(definition)

/** The plugins' head parts (decision 0009): rendered in every page's `<head>` by the layout, for the plugins that are on. */
export const pluginHeads = pluginSites.flatMap(site => (site.head ? [{ name: site.name, head: site.head }] : []))
