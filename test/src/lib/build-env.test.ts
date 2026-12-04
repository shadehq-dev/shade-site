import { describe, expect, it } from 'vitest'
import { loadBuildEnv } from '../../../src/lib/build-env.ts'

describe('loadBuildEnv', () => {
  const files: Record<string, string> = {
    '.env': 'SITE_IMAGES=1\nSHADE_API_TOKEN=from-site\n',
    '../shade/.env': [
      'APP_SECRET=never-in-the-site-build-0123456789abcdef',
      'DATABASE_URL=postgres://shade:secret@localhost:5432/shade',
      'STORAGE_S3_SECRET_ACCESS_KEY=s3-secret',
      'SHADE_MODULE_SIGNING_KEY=private-key',
      'SHADE_API_URL=http://localhost:4000',
      'SHADE_API_TOKEN=from-shade',
      'ASTRO_KEY=astro-key',
      ''
    ].join('\n')
  }
  const read = (file: string) => {
    if (!(file in files)) throw new Error('ENOENT')
    return files[file]!
  }

  it('takes only the site’s settings from SHADE’s .env, never its secrets', () => {
    const env: NodeJS.ProcessEnv = {}
    loadBuildEnv(env, read)
    expect(env).toEqual({ SITE_IMAGES: '1', SHADE_API_TOKEN: 'from-site', SHADE_API_URL: 'http://localhost:4000', ASTRO_KEY: 'astro-key' })
  })

  it('lets what is set already win, and works without either file', () => {
    const env: NodeJS.ProcessEnv = { SHADE_API_URL: 'https://admin.example.com' }
    loadBuildEnv(env, read)
    expect(env.SHADE_API_URL).toBe('https://admin.example.com')
    const empty: NodeJS.ProcessEnv = {}
    loadBuildEnv(empty, () => {
      throw new Error('ENOENT')
    })
    expect(empty).toEqual({})
  })
})
