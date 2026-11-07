/**
 * The website editor's canvas on this site (decision 0021), loaded only by /preview/canvas. The framework-free part
 * (the editor's tree and patches, outlines, selection, the colour mode) is `connectCanvas` from
 * `@shadestack/client/canvas`; what is this site's own is rendering a draft: `POST /preview/canvas/render`. Zod runs
 * jitless here (./zod-jitless), so it never probes `new Function` under the canvas's policy.
 */
import './zod-jitless'
import { connectCanvas } from '@shadestack/client/canvas'

export function startCanvas(adminOrigin: string): void {
  connectCanvas({
    adminOrigin,
    async render(body) {
      const response = await fetch('/preview/canvas/render', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      if (response.status === 401) return { error: 'expired' }
      if (!response.ok) return { error: 'failed' }
      return { html: await response.text() }
    }
  })
}
