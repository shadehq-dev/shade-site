import { describe, expect, it } from 'vitest'
import { markBuild, siteRelease } from '../../../src/lib/release.ts'

const NOW = new Date('2026-11-17T10:15:00.250Z')

describe('the build’s release (plan ER1)', () => {
  it('is SITE_RELEASE when set, else made from the time the build started', () => {
    expect(siteRelease({}, NOW)).toBe('site@20261117.101500')
    expect(siteRelease({ SITE_RELEASE: ' site@1a2b3c4 ' }, NOW)).toBe('site@1a2b3c4')
    // Not a release SHADE would take: the build stops rather than sending reports SHADE refuses.
    expect(() => siteRelease({ SITE_RELEASE: 'main/1a2b3c4' }, NOW)).toThrow(/is not a release/)
  })
})

describe('marking the build on SHADE', () => {
  const options = { apiUrl: 'https://admin.example.org/', token: 'shd_build', release: 'site@20261117.101500', startedAt: NOW, finishedAt: new Date('2026-11-17T10:17:00Z') }

  it('posts the release and the build’s times with the build token', async () => {
    const calls: { url: string, init: RequestInit }[] = []
    const fetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, init })
      return Response.json({ marked: true, deploy: 'created' })
    }) as typeof globalThis.fetch
    expect(await markBuild({ ...options, fetch })).toBe('sent')
    expect(calls[0]!.url).toBe('https://admin.example.org/api/packages/error-forwarding/builds')
    expect(calls[0]!.init).toMatchObject({ method: 'POST', headers: { authorization: 'Bearer shd_build' } })
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual({ release: 'site@20261117.101500', startedAt: '2026-11-17T10:15:00.250Z', finishedAt: '2026-11-17T10:17:00.000Z' })
  })

  it('never fails the build: no API or token, a refusal or no answer', async () => {
    expect(await markBuild({ ...options, token: undefined })).toBe('skipped')
    // SHADE took it, but its settings send nothing to an error server.
    expect(await markBuild({ ...options, fetch: (async () => Response.json({ marked: false, skipped: 'site-errors-off' })) as typeof globalThis.fetch })).toBe('not marked')
    expect(await markBuild({ ...options, fetch: (async () => new Response(null, { status: 404 })) as typeof globalThis.fetch })).toBe('refused 404')
    expect(await markBuild({ ...options, fetch: (async () => { throw new TypeError('fetch failed') }) as typeof globalThis.fetch })).toBe('unreachable')
  })
})
