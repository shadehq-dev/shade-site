import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Its own module cache: Vitest's default sits at the workspace root, shared with the site and the plugins, and
    // every run clears it when the lockfile changes, so runs in parallel removed it under each other.
    fsModuleCachePath: 'node_modules/.vitest-cache',
    include: ['src/**/*.test.ts', 'runner/**/*.test.ts'],
    exclude: ['node_modules/**', 'dist/**', 'builds/**']
  }
})
