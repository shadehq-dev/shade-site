// The site reads content through the sdk over HTTP, never SHADE's core or its database (SHADE's AGENTS.md, decision
// 0017): no import of `@shadestack/core/services`, `/db`, `/mcp` or `/plugins`, drizzle, postgres, sharp or the MCP SDK,
// in any source file (.astro included). `pnpm lint`.
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const FORBIDDEN = /^(@shadestack\/core\/(services|db|mcp|plugins)(\/.*)?|drizzle-orm(\/.*)?|postgres|sharp|@modelcontextprotocol\/.*)$/
const IMPORT = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g
const SOURCES = new Set(['.ts', '.mjs', '.js', '.astro'])
const SKIPPED = new Set(['node_modules', 'dist', 'builds', '.astro', '.shade', 'e2e', '.git'])

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIPPED.has(entry.name)) continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* files(path)
    else if (SOURCES.has(extname(entry.name))) yield path
  }
}

const problems = []
for (const file of files(root)) {
  for (const match of readFileSync(file, 'utf8').matchAll(IMPORT)) {
    const name = match[1] ?? match[2] ?? match[3]
    if (name && FORBIDDEN.test(name)) problems.push(`${relative(root, file)}: imports ${name}; the site reads content through the sdk over HTTP`)
  }
}
if (problems.length) {
  for (const problem of problems) console.error(problem)
  process.exit(1)
}
