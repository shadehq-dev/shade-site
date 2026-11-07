/** The most media items one canvas render reads: the read API's page of ids. */
export const MAX_DRAFT_MEDIA = 100

/**
 * The media library ids an unsaved tree names (`{ mediaId }` values: images, videos, posters, captions), once each, at
 * most `MAX_DRAFT_MEDIA`. The tree came from the editor and is checked again when it renders; only well-formed ids are
 * taken here.
 */
export function draftMediaIds(tree: unknown): string[] {
  const ids = new Set<string>()
  const visit = (value: unknown): void => {
    if (ids.size >= MAX_DRAFT_MEDIA || value === null || typeof value !== 'object') return
    if (Array.isArray(value)) {
      for (const item of value) visit(item)
      return
    }
    for (const [key, item] of Object.entries(value)) {
      if (key === 'mediaId' && typeof item === 'string' && /^[0-9a-f-]{36}$/i.test(item)) ids.add(item.toLowerCase())
      else visit(item)
    }
  }
  visit(tree)
  return [...ids]
}
