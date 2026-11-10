import { describe, expect, it } from 'vitest'
import { draftMediaIds, MAX_DRAFT_MEDIA } from '../../../src/lib/draft-media.ts'

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

describe('draftMediaIds', () => {
  it('finds every media id an unsaved tree names, once, wherever it stands', () => {
    const tree = {
      nodes: [
        { type: 'element', tag: 'img', attributes: { src: { kind: 'literal', value: { mediaId: id(1) } } } },
        { type: 'element', tag: 'video', attributes: { src: { kind: 'literal', value: { mediaId: id(2) } }, poster: { kind: 'literal', value: { mediaId: id(1) } } } }
      ]
    }
    expect(draftMediaIds(tree)).toEqual([id(1), id(2)])
  })

  it('takes only well-formed ids, and at most a page of them', () => {
    expect(draftMediaIds({ a: { mediaId: '../etc' }, b: { mediaId: 7 } })).toEqual([])
    expect(draftMediaIds(Array.from({ length: 150 }, (_, n) => ({ mediaId: id(n) })))).toHaveLength(MAX_DRAFT_MEDIA)
  })
})
