/** The server packages' site parts (@shadestack/astro, integrations/plugin-sites.ts): their head parts. */
declare module 'virtual:shade/plugin-sites' {
  /** An Astro component, as the layout renders it (`<Head … />`). */
  type AstroComponent = (props: Record<string, unknown>) => unknown

  export const pluginSites: { name: string, head: AstroComponent | null }[]
}
