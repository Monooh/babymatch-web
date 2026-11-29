#!/usr/bin/env node
// Checks every article of the blog, in every language, with the code the site itself uses to read them
// (src/lib/blog-parse.mjs), so an article that would stop the build is found before it is pushed. Run it after
// writing or changing one:
//   npm run blog:check
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LANGS, NAME_SEG, ineTables, parsePost } from '../src/lib/blog-parse.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const ine = ineTables(readFileSync(join(root, 'public/datos/nombres-ine/nombres-con-1000-personas-o-mas.csv'), 'utf8'))
// The name pages that exist, to catch a link to one that does not. The file is made by `npm run data`.
const master = join(root, 'src/data/master.json')
const slugs = existsSync(master) ? new Set(JSON.parse(readFileSync(master, 'utf8')).map(e => e.slug)) : null
if (!slugs) console.log('  (src/data/master.json is not there: links to name pages are not checked; run `npm run data` first)')

const filesOf = lang => { const dir = join(root, 'content/blog', lang); return existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.md') && f !== 'LEEME.md').sort() : [] }
const originals = new Set(filesOf('es').map(f => f.slice(0, -3)))
/** @type {Map<string, Set<string>>} which languages each Spanish article is in */
const done = new Map([...originals].map(s => [s, new Set()]))
let bad = 0, n = 0
const today = new Date().toISOString().slice(0, 10)
for (const lang of LANGS) {
  const titles = new Map(), refs = new Map()
  const files = filesOf(lang)
  if (files.length) console.log(`${lang}`)
  for (const file of files) {
    n++
    try {
      const text = readFileSync(join(root, 'content/blog', lang, file), 'utf8')
      const p = parsePost(text, file.slice(0, -3), ine, lang)
      for (const m of text.matchAll(new RegExp(`\\]\\(/${lang}/${NAME_SEG[lang]}/([^/#?)\\s]+)\\)`, 'g'))) if (slugs && !slugs.has(m[1])) throw new Error(`blog/${lang}/${p.slug}.md links to the name page "${m[1]}", and there is no such page`)
      for (const link of p.links) if (/^https:\/\/(www\.)?babymatch\.app/.test(link)) throw new Error(`blog/${lang}/${p.slug}.md: write links to this site as "/${lang}/…", not with the domain: ${link}`)
      if (lang !== 'es' && p.ref !== p.slug && !originals.has(p.ref)) throw new Error(`blog/${lang}/${p.slug}.md says it translates "${p.ref}", and there is no such Spanish article`)
      if (lang !== 'es' && p.ref === p.slug && !originals.has(p.ref)) throw new Error(`blog/${lang}/${p.slug}.md has no "ref": add the file name of the Spanish article it translates`)
      if (refs.has(p.ref)) throw new Error(`blog/${lang}/${p.slug}.md and ${refs.get(p.ref)}.md are the same article twice`)
      refs.set(p.ref, p.slug)
      if (titles.has(p.title)) throw new Error(`blog/${lang}/${p.slug}.md has the same title as ${titles.get(p.title)}.md`)
      titles.set(p.title, p.slug)
      if (lang !== 'es') { const o = parsePost(readFileSync(join(root, 'content/blog/es', p.ref + '.md'), 'utf8'), p.ref, ine, 'es'); if (o.date !== p.date || o.kind !== p.kind) throw new Error(`blog/${lang}/${p.slug}.md must have the date and the kind of the Spanish article (${o.date}, ${o.kind})`) }
      done.get(p.ref)?.add(lang)
      console.log(`  ✓ ${p.slug}  (${p.kind}, ${p.date}${p.date > today ? ', waits for its day' : ''}, ${p.words} words, ${p.faq.length} questions)`)
    } catch (e) {
      bad++
      console.log('  ✗ ' + (e instanceof Error ? e.message : String(e)))
    }
  }
}
const missing = [...done].filter(([, langs]) => langs.size < LANGS.length).map(([slug, langs]) => `${slug}: ${LANGS.filter(l => !langs.has(l)).join(', ')}`)
if (missing.length) console.log(`\nNot translated yet (the site is built all the same, those languages just do not have the article):\n  ${missing.join('\n  ')}`)
console.log(`\n${n - bad} of ${n} articles are fine`)
process.exit(bad ? 1 : 0)
