import type { APIRoute } from 'astro'
import { SHADE_API_URL, SHADE_ISLAND_SECRET, SHADE_ACCOUNT_URL } from 'astro:env/server'
import { serverIslandRoute } from '@shadestack/client/islands'

/**
 * The island route of a site on a static host (plan FK1), on the site's Node server on the instance: each personal part
 * the build sealed (`SHADE_ISLAND_SECRET`), rendered for the visitor asking, who is the account API's session for their
 * cookie. The pages on the static host ask it at its own address (`SHADE_ISLAND_URL`, under SHADE's, so the sign-in
 * cookie goes there and never to the host), from the site's origin (Astro's `site`, SHADE's Site URL): those requests
 * are answered with CORS and credentials; any other site's are refused.
 */
export const prerender = false

export const GET: APIRoute = ({ request, site }) =>
  serverIslandRoute({ SHADE_ISLAND_SECRET, SHADE_API_URL, SHADE_ACCOUNT_URL }, { siteOrigin: site?.origin })(request)
