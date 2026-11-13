import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ShadeApiError } from '@shadestack/core/sdk'

vi.mock('astro:env/server', () => ({ SHADE_API_URL: 'https://admin.example.org', SHADE_API_TOKEN: 'shd_x' }))

const layout = vi.fn()
const data = vi.fn()
vi.mock('../../../src/lib/shade.ts', () => ({
  shade: { layout: (...args: unknown[]) => layout(...args), data: (...args: unknown[]) => data(...args), site: vi.fn() },
  getSiteData: vi.fn()
}))

const { defaultLayout, siteStyles } = await import('../../../src/lib/page.ts')

function answer(status: number, body = ''): typeof fetch {
  return (async () => new Response(body, { status })) as unknown as typeof fetch
}

describe('the site\'s styles', () => {
  const original = globalThis.fetch
  beforeEach(() => {
    vi.resetModules()
  })
  afterEach(() => {
    globalThis.fetch = original
  })

  it('throws on a failed read and reads again next time, gives none on 404, and keeps a good read', async () => {
    const { siteStyles: fresh } = await import('../../../src/lib/page.ts')
    globalThis.fetch = answer(500)
    await expect(fresh()).rejects.toThrow('500')
    globalThis.fetch = (async () => {
      throw new Error('ECONNREFUSED')
    }) as unknown as typeof fetch
    await expect(fresh()).rejects.toThrow('ECONNREFUSED')
    globalThis.fetch = answer(404)
    expect(await fresh()).toBe('')
    globalThis.fetch = answer(200, '.a{color:red}')
    expect(await fresh()).toBe('')
  })

  it('reads fresh on a preview, and shows the page without styles when the read fails', async () => {
    globalThis.fetch = answer(200, '.a{color:red}')
    expect(await siteStyles({ preview: true })).toBe('.a{color:red}')
    globalThis.fetch = answer(200, '.b{color:blue}')
    expect(await siteStyles({ preview: true })).toBe('.b{color:blue}')
    globalThis.fetch = answer(502)
    expect(await siteStyles({ preview: true })).toBe('')
  })
})

describe('the default header and footer', () => {
  it('fails a build on a failed read, but not on 404 (none) or in a preview', async () => {
    layout.mockRejectedValueOnce(new ShadeApiError(502, 'bad gateway'))
    await expect(defaultLayout('nl', {})).rejects.toThrow('bad gateway')
    layout.mockRejectedValueOnce(new ShadeApiError(404, 'no such route'))
    expect(await defaultLayout('nl', {})).toMatchObject({ header: null, footer: null })
    layout.mockRejectedValueOnce(new ShadeApiError(502, 'bad gateway'))
    expect(await defaultLayout('nl', {}, { preview: true })).toMatchObject({ header: null, footer: null })
    expect(data).not.toHaveBeenCalled()
  })
})
