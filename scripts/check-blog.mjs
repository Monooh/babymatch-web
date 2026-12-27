#!/usr/bin/env node
// Checks every article of the blog with the code the site itself uses to read them (src/lib/blog-parse.mjs), so an
// article that would stop the build is found before it is pushed. Run it after writing or changing one:
//   npm run blog:check
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LANGS, NAME_SEG, parsePost, ssaTables } from '../src/lib/blog-parse.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const ssa = ssaTables(readFileSync(join(root, 'data/stats/en.json'), 'utf8'))
// The name pages that exist, to catch a link to one that does not. The file is made by `npm run data`.
const master = join(root, 'src/data/master.json')
const slugs = existsSync(master) ? new Set(JSON.parse(readFileSync(master, 'utf8')).map(e => e.slug)) : null
if (!slugs) console.log('  (src/data/master.json is not there: links to name pages are not checked; run `npm run data` first)')

let bad = 0, n = 0
const today = new Date().toISOString().slice(0, 10)
for (const lang of LANGS) {
  const dir = join(root, 'content/blog', lang), titles = new Map()
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md') && f !== 'LEEME.md').sort()) {
    n++
    try {
      const text = readFileSync(join(dir, file), 'utf8')
      const p = parsePost(text, file.slice(0, -3), ssa, lang)
      for (const m of text.matchAll(new RegExp(`\\]\\(/${lang}/${NAME_SEG[lang]}/([^/#?)\\s]+)\\)`, 'g'))) if (slugs && !slugs.has(m[1])) throw new Error(`blog/${lang}/${p.slug}.md links to the name page "${m[1]}", and there is no such page`)
      for (const link of p.links) if (/^https:\/\/(www\.)?babymatch\.app/.test(link)) throw new Error(`blog/${lang}/${p.slug}.md: write links to this site as "/${lang}/…", not with the domain: ${link}`)
      if (/€|\b(colour|favourite|surname|mum)\b/i.test(text)) throw new Error(`blog/${lang}/${p.slug}.md: American English and dollars: no "€", "colour", "favourite", "surname" (last name) or "mum" (mom)`)
      if (titles.has(p.title)) throw new Error(`blog/${lang}/${p.slug}.md has the same title as ${titles.get(p.title)}.md`)
      titles.set(p.title, p.slug)
      console.log(`  ✓ ${p.slug}  (${p.kind}, ${p.date}${p.date > today ? ', waits for its day' : ''}, ${p.words} words, ${p.faq.length} questions)`)
    } catch (e) {
      bad++
      console.log('  ✗ ' + (e instanceof Error ? e.message : String(e)))
    }
  }
}
console.log(`\n${n - bad} of ${n} articles are fine`)
process.exit(bad ? 1 : 0)
