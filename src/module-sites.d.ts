/** The server packages' site parts (@shadestack/astro, integrations/module-sites.ts): their head parts. */
declare module 'virtual:shade/module-sites' {
  /** An Astro component, as the layout renders it (`<Head … />`). */
  type AstroComponent = (props: Record<string, unknown>) => unknown

  export const moduleSites: { name: string, head: AstroComponent | null }[]
}
