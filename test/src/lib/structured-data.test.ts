import { describe, expect, it } from 'vitest'
import { siteStructuredData } from '../../../src/lib/structured-data.ts'

describe('the site\'s structured data', () => {
  it('names the website and the organisation behind it, from the settings, in the page\'s language', () => {
    expect(siteStructuredData({ siteName: 'SHADE', siteUrl: 'https://example.org' }, 'en')).toEqual([
      { '@context': 'https://schema.org', '@type': 'WebSite', 'name': 'SHADE', 'url': 'https://example.org/', 'inLanguage': 'en' },
      { '@context': 'https://schema.org', '@type': 'Organization', 'name': 'SHADE', 'url': 'https://example.org/' }
    ])
  })
})
