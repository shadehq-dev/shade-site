/**
 * Editor bridge for the /preview route, loaded only there. The framework-free part (outlines, selection, hover, scroll
 * sync, the theme editor's tokens) is `connectPreview` from `@shadestack/client/preview` (decision 0017); what is
 * Astro's own stays here: `layout`, the layout editor's unsaved header or footer, rendered by `POST /preview/layout`
 * and swapped in. A page's unsaved content is the website editor's canvas's (`/preview/canvas`, decision 0021).
 */
import { connectPreview } from '@shadestack/client/preview'

export interface PreviewBridgeOptions {
  /** Origin of the SHADE admin (the only origin allowed to talk to this page). */
  adminOrigin: string
  pageId: string
}

/** Starts the bridge. No-op outside an iframe. */
export function initPreviewBridge(options: PreviewBridgeOptions): void {
  connectPreview({
    ...options,
    async onLayout(layout, token) {
      const response = await fetch('/preview/layout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, ...layout })
      })
      if (!response.ok) return
      const template = document.createElement('template')
      template.innerHTML = await response.text()
      const header = template.content.querySelector('[data-layout-header] > *')
      const footer = template.content.querySelector('[data-layout-footer] > *')
      if (layout.navigation && header) document.querySelector('header.site-header')?.replaceWith(header)
      if (layout.footer && footer) document.querySelector('footer.site-footer')?.replaceWith(footer)
    }
  })
}
