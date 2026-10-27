import { blockCode } from '@shadestack/astro/components'
import { resolvePage } from '@shadestack/astro/tree'
import { bindTemplate, blockView } from '@shadestack/core/blocks'
import type { PublishedPage } from '@shadestack/core/schema'
import { getSiteData, renderContext, resolveData, resolveForms } from './shade'

/**
 * A draft for the website editor's canvas (decision 0021): `tree` (the stored one, or the editor's unsaved one)
 * resolved in edit mode by `@shadestack/render`, with SHADE's old blocks as code components (`blockCode`), each block
 * rendered as the site renders it (an item template's bound to its sample item), with its data and forms. Media
 * added to the draft since it was saved show once it is saved.
 */
export async function canvasPage(page: PublishedPage, tree: unknown) {
  const site = await getSiteData(page.locale)
  const view = blockView(tree)
  const blocks = page.item ? bindTemplate(view, page.item) : view
  const [data, forms] = await Promise.all([resolveData(blocks, page.locale), resolveForms(blocks, page.locale)])
  const blocksCode = blockCode(blocks, { ...renderContext(page, site, true, data, forms), edit: true })
  const result = resolvePage({ tree, codeComponents: blocksCode.codeComponents, locale: page.locale, defaultLocale: site.settings.languages.default, edit: true })
  return { site, result, code: blocksCode.code, context: blocksCode.context }
}
