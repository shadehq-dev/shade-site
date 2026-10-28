import { describe, expect, it } from 'vitest'
import { pageLanguages } from './languages'

describe('the page in each language (editor plan C5c)', () => {
  it('names each language in itself, the default first, and marks the one the page is in', () => {
    expect(pageLanguages({ locale: 'en', alternates: { nl: '/over-ons', en: '/en/about-us' } })).toEqual([
      { code: 'nl', name: 'Nederlands', url: '/over-ons', current: false },
      { code: 'en', name: 'English', url: '/en/about-us', current: true }
    ])
    expect(pageLanguages({ locale: 'nl', alternates: { nl: '/' } })).toEqual([{ code: 'nl', name: 'Nederlands', url: '/', current: true }])
  })
})
