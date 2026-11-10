import { describe, expect, it } from 'vitest'
import { stylesFilePath } from '../../../src/lib/styles-file.ts'

describe('the site\'s styles as a file', () => {
  it('is named by what it holds, so changed styles get a new name', () => {
    const path = stylesFilePath('.card{color:red}')
    expect(path).toMatch(/^\/styles\/[0-9a-f]{16}\.css$/)
    expect(stylesFilePath('.card{color:red}')).toBe(path)
    expect(stylesFilePath('.card{color:blue}')).not.toBe(path)
  })
})
