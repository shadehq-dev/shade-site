import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'runner/**/*.test.ts'],
    exclude: ['node_modules/**', 'dist/**', 'builds/**']
  }
})
