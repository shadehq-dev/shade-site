/** The server packages' site parts (@shadestack/astro, integrations/plugin-sites.ts). */
declare module 'virtual:shade/plugin-sites' {
  import type { registerBlock } from '@shadestack/core/blocks'
  import type { AstroComponent } from '@shadestack/astro/components'

  export const pluginSites: { name: string, components: Record<string, AstroComponent>, blocks: Parameters<typeof registerBlock>[0][], head: AstroComponent | null }[]
}
