// Strips `.js` extensions from relative import/export specifiers in the generated
// Prisma client. Prisma 7's `prisma-client` generator emits ESM `.js` specifiers,
// but the files are `.ts` and the @repo/db package is consumed as source by
// Turbopack with NodeNext resolution, which fails to resolve the literal `.js`.
// Extensionless specifiers resolve correctly. Run automatically after `prisma generate`.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'src', 'generated', 'prisma')

const RE_FROM = /(from\s+['"]\.[^'"]*?)\.js(['"])/g
const RE_IMPORT = /(import\(\s*['"]\.[^'"]*?)\.js(['"])/g

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full)
    else if (entry.endsWith('.ts')) {
      const src = readFileSync(full, 'utf8')
      const out = src.replace(RE_FROM, '$1$2').replace(RE_IMPORT, '$1$2')
      if (out !== src) writeFileSync(full, out)
    }
  }
}

walk(root)
console.log('[strip-import-ext] generated Prisma client imports normalized (extensionless)')
