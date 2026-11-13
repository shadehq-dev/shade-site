import { describe, expect, it, vi } from 'vitest'

vi.mock('astro:env/server', () => ({ SHADE_API_URL: 'https://admin.example.org', SHADE_API_TOKEN: 'shd_x' }))

const site = vi.fn()
vi.mock('@shadestack/client/render', () => ({ createSiteClient: () => ({ site: (...args: unknown[]) => site(...args), pages: vi.fn() }) }))

const { getSiteData } = await import('../../../src/lib/shade.ts')

describe('the site data', () => {
  it('is kept for the build, read again when fresh (a preview server outlives publishes), and forgotten after a failure', async () => {
    site.mockResolvedValue({ theme: 'one' })
    expect(await getSiteData('nl')).toEqual({ theme: 'one' })
    site.mockResolvedValue({ theme: 'two' })
    expect(await getSiteData('nl')).toEqual({ theme: 'one' })
    expect(await getSiteData('nl', { fresh: true })).toEqual({ theme: 'two' })
    site.mockRejectedValueOnce(new Error('down'))
    await expect(getSiteData('en')).rejects.toThrow('down')
    expect(await getSiteData('en')).toEqual({ theme: 'two' })
  })
})
