import type { APIRoute, GetStaticPaths } from 'astro'
import { siteStyles } from '../../lib/page.ts'
import { stylesHash } from '../../lib/styles-file.ts'

/**
 * `/styles/<hash>.css`: the site's styles as the last publish compiled them, written into the static build as one
 * file every page links to (`Base.astro`), named by what it holds. None when the site has no styles. Prerendered.
 */
export const prerender = true

export const getStaticPaths = (async () => {
  const css = await siteStyles()
  return css ? [{ params: { hash: stylesHash(css) } }] : []
}) satisfies GetStaticPaths

export const GET: APIRoute = async () => {
  return new Response(await siteStyles(), { headers: { 'content-type': 'text/css; charset=utf-8' } })
}
