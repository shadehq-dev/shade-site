import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { builtScripts, MAX_ENCODED, removeSourceMaps, uploadSourceMaps } from '../../../src/lib/source-maps.ts'

let build = ''
beforeEach(async () => {
  build = await mkdtemp(join(tmpdir(), 'site-maps-'))
  await mkdir(join(build, 'client', '_astro', 'chunks'), { recursive: true })
  await mkdir(join(build, 'server'), { recursive: true })
  await writeFile(join(build, 'client', '_astro', 'index.B1.js'), 'a()')
  await writeFile(join(build, 'client', '_astro', 'index.B1.js.map'), '{"version":3,"mappings":"AAAA"}')
  await writeFile(join(build, 'client', '_astro', 'chunks', 'cart.C2.mjs'), 'b()')
  await writeFile(join(build, 'client', '_astro', 'chunks', 'cart.C2.mjs.map'), '{"version":3,"mappings":"AAAA"}')
  // A map without its script, and a style's: not sent, still removed.
  await writeFile(join(build, 'client', '_astro', 'gone.js.map'), '{}')
  await writeFile(join(build, 'client', '_astro', 'page.css.map'), '{}')
  await writeFile(join(build, 'server', 'entry.mjs.map'), '{}')
})
afterEach(async () => {
  await rm(build, { recursive: true, force: true })
})

describe('the build’s source maps (plan ER2)', () => {
  it('finds each script with its map beside it, by its path on the site', async () => {
    expect((await builtScripts(join(build, 'client'))).map(script => script.path)).toEqual(['/_astro/chunks/cart.C2.mjs', '/_astro/index.B1.js'])
  })

  it('sends each script with its map, gzipped, with the build token', async () => {
    const bodies: Record<string, string>[] = []
    const fetch = (async (url: string, init: RequestInit) => {
      expect(url).toBe('https://admin.example.org/api/packages/error-forwarding/builds/source-maps')
      expect(init.headers).toMatchObject({ authorization: 'Bearer shd_build' })
      bodies.push(JSON.parse(String(init.body)) as Record<string, string>)
      return Response.json({ uploaded: true })
    }) as typeof globalThis.fetch
    const scripts = await builtScripts(join(build, 'client'))
    expect(await uploadSourceMaps({ apiUrl: 'https://admin.example.org/', token: 'shd_build', release: 'site@1', scripts, fetch })).toEqual({ sent: 2, tooLarge: [], refused: null })
    expect(bodies.map(body => [body.release, body.path, gunzipSync(Buffer.from(body.source!, 'base64')).toString()])).toEqual([
      ['site@1', '/_astro/chunks/cart.C2.mjs', 'b()'],
      ['site@1', '/_astro/index.B1.js', 'a()']
    ])
    expect(gunzipSync(Buffer.from(bodies[0]!.map!, 'base64')).toString()).toBe('{"version":3,"mappings":"AAAA"}')
  })

  it('stops at SHADE’s first refusal, and leaves out a map too large for one request', async () => {
    let calls = 0
    const refusing = (async () => {
      calls++
      return new Response(null, { status: 404 })
    }) as typeof globalThis.fetch
    const scripts = await builtScripts(join(build, 'client'))
    expect(await uploadSourceMaps({ apiUrl: 'https://admin.example.org', token: 't', release: 'site@1', scripts, fetch: refusing }))
      .toEqual({ sent: 0, tooLarge: [], refused: '/_astro/chunks/cart.C2.mjs: 404' })
    expect(calls).toBe(1)
    // Random bytes don't shrink when gzipped.
    await writeFile(join(build, 'client', '_astro', 'index.B1.js.map'), Buffer.from(Array.from({ length: MAX_ENCODED }, () => Math.floor(Math.random() * 256))))
    const ok = (async () => Response.json({ uploaded: true })) as typeof globalThis.fetch
    expect(await uploadSourceMaps({ apiUrl: 'https://admin.example.org', token: 't', release: 'site@1', scripts, fetch: ok }))
      .toEqual({ sent: 1, tooLarge: ['/_astro/index.B1.js'], refused: null })
  })

  it('removes every map from the build, client and server, and keeps the scripts', async () => {
    expect(await removeSourceMaps(build)).toBe(5)
    expect((await builtScripts(join(build, 'client')))).toEqual([])
    expect(existsSync(join(build, 'client', '_astro', 'index.B1.js'))).toBe(true)
    expect(await removeSourceMaps(build)).toBe(0)
  })
})
