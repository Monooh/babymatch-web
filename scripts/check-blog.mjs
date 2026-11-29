#!/usr/bin/env node
// Checks every article of the blog with the code the site itself uses to read them (src/lib/blog-parse.mjs), so an
// article that would stop the build is found before it is pushed. Run it after writing or changing one:
//   npm run blog:check
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ineTables, parsePost } from '../src/lib/blog-parse.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const ine = ineTables(readFileSync(join(root, 'public/datos/nombres-ine/nombres-con-1000-personas-o-mas.csv'), 'utf8'))
// The name pages that exist, to catch a link to one that does not. The file is made by `npm run data`.
const master = join(root, 'src/data/master.json')
const slugs = existsSync(master) ? new Set(JSON.parse(readFileSync(master, 'utf8')).map(e => e.slug)) : null
if (!slugs) console.log('  (src/data/master.json is not there: links to name pages are not checked; run `npm run data` first)')

let bad = 0, n = 0
const today = new Date().toISOString().slice(0, 10)
for (const lang of ['es']) {
  const dir = join(root, 'content/blog', lang)
  const seen = new Map()
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md') && f !== 'LEEME.md').sort()) {
    n++
    try {
      const p = parsePost(readFileSync(join(dir, file), 'utf8'), file.slice(0, -3), ine)
      for (const link of p.links) {
        const m = link.match(new RegExp(`^/${lang}/nombres/([^/#?]+)$`))
        if (m && slugs && !slugs.has(m[1])) throw new Error(`blog/${p.slug}.md links to ${link}, and there is no such name page`)
        if (/^https:\/\/(www\.)?babymatch\.app/.test(link)) throw new Error(`blog/${p.slug}.md: write links to this site as "/es/…", not with the domain: ${link}`)
      }
      if (seen.has(p.title)) throw new Error(`blog/${p.slug}.md has the same title as ${seen.get(p.title)}.md`)
      seen.set(p.title, p.slug)
      console.log(`  ✓ ${p.slug}  (${p.kind}, ${p.date}${p.date > today ? ', waits for its day' : ''}, ${p.words} words, ${p.faq.length} questions)`)
    } catch (e) {
      bad++
      console.log('  ✗ ' + (e instanceof Error ? e.message : String(e)))
    }
  }
}
console.log(`${n - bad} of ${n} articles are fine`)
process.exit(bad ? 1 : 0)
