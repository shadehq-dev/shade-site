import { defineMiddleware } from 'astro:middleware'
import { SHADE_API_URL, SHADE_ACCOUNT_URL } from 'astro:env/server'
import { previewPolicy } from '@shadestack/astro/content-security'

/** The pages rendered per request: the draft preview and the website editor's canvas (decision website:0002). */
const RENDERED = new Set(['/preview', '/preview/canvas'])

/**
 * The pages rendered per request (`RENDERED`) can't get a policy from the build. They get the site's
 * Content-Security-Policy as a header here, with the hashes of the inline scripts they rendered, and only the admin
 * may frame them. Built pages carry theirs as a meta tag (`@shadestack/astro`'s content-security integration). Not in
 * `astro dev`, whose own inline scripts and websocket the policy would block.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next()
  // Astro renders `/preview/` as `/preview` (its `trailingSlash` is `ignore`): the policy goes with the page either way.
  const path = context.url.pathname.replace(/\/+$/, '') || '/'
  if (!import.meta.env.PROD || !RENDERED.has(path) || !response.headers.get('content-type')?.includes('text/html')) return response
  const html = await response.text()
  const headers = new Headers(response.headers)
  headers.set('content-security-policy', previewPolicy(html, {
    accountApiUrl: SHADE_ACCOUNT_URL || SHADE_API_URL,
    mediaBaseUrl: process.env.SHADE_MEDIA_BASE_URL || `${SHADE_API_URL}/uploads`,
    adminOrigin: SHADE_API_URL
  }))
  return new Response(html, { status: response.status, statusText: response.statusText, headers })
})
