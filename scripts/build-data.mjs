#!/usr/bin/env node
// Merges data/raw/*.txt (pipe-separated, see data/BRIEF.md) into:
//   src/data/master.json            every name with every language (server only)
//   public/data/names.<lang>.json   compact rows for the app, one file per published language
//   data/ids.json                   slug -> numeric id, append-only so shared links keep working
import { americanMeaning } from '../src/lib/american.mjs'
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const RAW = join(ROOT, 'data/raw')
const LOCALES = ['es', 'en', 'fr', 'de', 'it', 'pt'] // the columns of data/raw
const PUBLISHED = ['en'] // LOCALES in src/i18n/config.ts
const ROOTS = ['latin', 'greek', 'hebrew', 'germanic', 'celtic', 'norse', 'slavic', 'arabic', 'persian', 'turkish', 'sanskrit', 'japanese', 'chinese', 'korean', 'african', 'polynesian', 'basque', 'native', 'other']
const CULTURES = ['spanish', 'basque', 'catalan', 'galician', 'portuguese', 'french', 'italian', 'german', 'english', 'irish', 'scottish', 'welsh', 'scandinavian', 'dutch', 'russian', 'polish', 'greek', 'hebrew', 'arabic', 'turkish', 'persian', 'indian', 'japanese', 'chinese', 'korean', 'african', 'hawaiian', 'intl']
const TAGS = ['biblical', 'saint', 'mythology', 'nature', 'flower', 'celestial', 'sea', 'royal', 'literary', 'classic', 'vintage', 'modern', 'trendy', 'strong', 'sweet', 'virtue', 'gem', 'animal', 'place', 'warrior', 'light', 'love', 'music']
const TAG_ALIASES = { noble: 'royal', mythological: 'mythology', mythic: 'mythology', floral: 'flower', star: 'celestial', moon: 'celestial', water: 'sea', bible: 'biblical', saints: 'saint', royalty: 'royal', popular: 'trendy', unique: 'modern' }
const LOCALE_CULTURES = { es: ['spanish', 'basque', 'catalan', 'galician'], en: ['english', 'irish', 'scottish', 'welsh'], fr: ['french'], de: ['german'], it: ['italian'], pt: ['portuguese'] }

const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/ß/g, 'ss').replace(/[øØ]/g, 'o').replace(/[æÆ]/g, 'ae').replace(/[łŁ]/g, 'l').replace(/[đĐ]/g, 'd')
  .replace(/[ıİ]/g, 'i').replace(/[þÞ]/g, 'th').replace(/[ðÐ]/g, 'd').replace(/[œŒ]/g, 'oe').toLowerCase()
const slugify = s => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function syllables(name) {
  let total = 0
  for (const word of name.split(/[\s-]+/)) {
    const w = fold(word).replace(/[^a-z]/g, '')
    if (!w) continue
    let n = (w.match(/[aeiouy]+/g) || []).length
    n += (w.match(/eo|ao/g) || []).length                      // Le-o, Pa-o-lo
    if (/(ea|oa|ia|ua)h?$/.test(w) && w.length > 3) n += 1          // An-dre-a, No-ah, Ma-ri-a
    else if (/[íúÍÚ][aeoAEO]|[aeoAEO][íúÍÚ]/.test(word.normalize('NFC'))) n += 1 // Lu-cí-a, Ra-úl
    total += Math.max(1, n)
  }
  return Math.max(1, total)
}

const NAME_OK = /^[\p{L}][\p{L}\p{M}' ’·-]*$/u
const clean = s => s.trim().replace(/\s+/g, ' ').replace(/[.。]+$/, '')

const stats = { files: 0, lines: 0, bad: 0, merged: 0 }
const bad = []
const bySlug = new Map()

for (const file of readdirSync(RAW).filter(f => f.endsWith('.txt')).sort()) {
  stats.files++
  const text = readFileSync(join(RAW, file), 'utf8')
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return
    stats.lines++
    const f = line.split('|').map(clean)
    const fail = why => { stats.bad++; bad.push(`${file}:${i + 1} ${why}: ${line.slice(0, 80)}`) }
    if (f.length !== 12) return fail(`fields=${f.length}`)
    let [name, g, root, cultures, pop, tags, ...m] = f
    name = name.replace(/’/g, "'").normalize('NFC')
    if (!NAME_OK.test(name) || name.length > 28) return fail('name')
    if (!['f', 'm', 'u'].includes(g)) return fail('gender')
    if (!ROOTS.includes(root)) root = 'other'
    const cs = [...new Set(cultures.split(',').map(s => s.trim().toLowerCase()).filter(c => CULTURES.includes(c)))]
    if (!cs.length) return fail('cultures')
    const p = Math.min(5, Math.max(1, parseInt(pop, 10) || 2))
    const ts = [...new Set(tags.split(',').map(s => s.trim().toLowerCase()).map(t => TAG_ALIASES[t] || t).filter(t => TAGS.includes(t)))].slice(0, 4)
    if (m.some(x => !x || x.length > 90)) return fail('meaning')
    const slug = slugify(name)
    if (!slug) return fail('slug')
    const rec = { name, g, root, cs, p, ts, m: Object.fromEntries(LOCALES.map((l, k) => { const said = l === 'en' ? americanMeaning(m[k]) : m[k]; return [l, said[0].toUpperCase() + said.slice(1)] })) }
    if (!bySlug.has(slug)) bySlug.set(slug, [])
    else stats.merged++
    bySlug.get(slug).push(rec)
  })
}

// Two different names can fold to one slug (Julia, a girl; Julià, a Catalan boy). When the spellings never share a
// gender they are different names: the better-known one keeps the slug, the other gets a gender suffix.
for (const [slug, recs] of [...bySlug]) {
  const spellings = new Map()
  for (const r of recs) { if (!spellings.has(r.name)) spellings.set(r.name, new Set()); spellings.get(r.name).add(r.g) }
  if (spellings.size < 2) continue
  const pure = g => [...spellings].filter(([, gs]) => gs.size === 1 && gs.has(g)).map(([n]) => n)
  const fs = pure('f'), ms = pure('m')
  if (!fs.length || !ms.length) continue
  const weight = names => Math.max(...recs.filter(r => names.includes(r.name)).map(r => r.p))
  const [keep, move, g] = weight(fs) >= weight(ms) ? [fs, ms, 'm'] : [ms, fs, 'f']
  bySlug.set(slug, recs.filter(r => !move.includes(r.name)))
  bySlug.set(`${slug}-${g}`, recs.filter(r => move.includes(r.name)))
  stats.split = (stats.split || 0) + 1
}

// Stable ids.
const idsPath = join(ROOT, 'data/ids.json')
const ids = existsSync(idsPath) ? JSON.parse(readFileSync(idsPath, 'utf8')) : {}
let nextId = Math.max(0, ...Object.values(ids)) + 1
for (const slug of [...bySlug.keys()].sort()) if (!(slug in ids)) ids[slug] = nextId++

const localeOf = c => LOCALES.find(l => LOCALE_CULTURES[l].includes(c))

const master = []
for (const [slug, recs] of bySlug) {
  // The best-known spelling leads; the others contribute cultures, tags and per-language forms.
  const lead = [...recs].sort((a, b) => b.p - a.p)[0]
  const forms = { _: lead.name }
  const genders = { _: recs.every(r => r.g === lead.g) ? lead.g : 'u' }
  // The line whose main culture belongs to a site language decides how that language spells and genders the
  // name; secondary cultures only fill languages nobody claimed.
  const assigned = {}
  for (const r of recs) { const l = localeOf(r.cs[0]); if (l && !assigned[l]) assigned[l] = r }
  for (const r of [lead, ...recs]) for (const l of r.cs.map(localeOf)) if (l && !assigned[l]) assigned[l] = r
  for (const [l, r] of Object.entries(assigned)) {
    if (r.name !== forms._) forms[l] = r.name
    // Writers of the same language who disagree on gender mean the name is unisex there.
    const same = recs.filter(x => localeOf(x.cs[0]) === l)
    const g = same.length && same.some(x => x.g !== same[0].g) ? 'u' : r.g
    if (g !== genders._) genders[l] = g
  }
  const cultures = [...new Set(recs.flatMap(r => r.cs))].sort((a, b) => CULTURES.indexOf(a) - CULTURES.indexOf(b))
  // keep the lead's main culture first
  cultures.sort((a, b) => (a === lead.cs[0] ? -1 : b === lead.cs[0] ? 1 : 0))
  const tags = [...new Set([...lead.ts, ...recs.flatMap(r => r.ts)])].slice(0, 5)
  master.push({
    id: ids[slug], slug, f: forms, g: genders, root: lead.root, c: cultures,
    p: Math.max(...recs.map(r => r.p)), t: tags, s: syllables(lead.name), m: lead.m,
  })
}
master.sort((a, b) => a.slug.localeCompare(b.slug))

// ───── Real-world data layered on top of the names (both optional: the site builds without them) ─────
// Same order as FAME in src/lib/model.ts: people first, then the stories whose characters make a list.
const FICTION = ['harry-potter', 'disney', 'pixar', 'star-wars', 'marvel', 'dc', 'game-of-thrones', 'middle-earth', 'twilight', 'stranger-things', 'friends', 'simpsons', 'pokemon', 'shakespeare', 'attack-on-titan', 'greys-anatomy']
const FAME = ['youtuber', 'tiktoker', 'influencer', 'singer', 'actor', 'footballer', 'model', ...FICTION]
const NEW_ENTRY = 999
const entryBySlug = new Map(master.map(e => [e.slug, e]))
const entryByForm = new Map()
for (const e of master) for (const f of Object.values(e.f)) { const k = slugify(f); if (!entryByForm.has(k)) entryByForm.set(k, e) }
/** The entry a real-world spelling refers to; `g` prefers the girl's or the boy's name when two share a slug. */
function findEntry(name, g) {
  const k = slugify(name)
  const options = [entryBySlug.get(k), entryBySlug.get(`${k}-f`), entryBySlug.get(`${k}-m`), entryByForm.get(k)].filter(Boolean)
  return options.find(e => !g || e.g._ === g || e.g._ === 'u') || options[0]
}
const readJson = path => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null)

// Names borne by the best-known people of a kind (data/creators.json, from scripts/fetch-people.mjs).
const creators = readJson(join(ROOT, 'data/creators.json')) || {}
const fame = {} // slug → kind → the best-known person with that name
// People we would rather not hold up as a namesake on a baby-name site, by their English name (data/people-exclude.json).
const excluded = new Set((readJson(join(ROOT, 'data/people-exclude.json')) || []).map(x => x.toLowerCase()))
for (const kind of FAME) {
  for (const person of creators[kind] || []) {
    if (excluded.has((person.l.en || '').toLowerCase())) continue
    for (const given of person.given) {
      const e = findEntry(given)
      if (!e) continue
      fame[e.slug] ||= {}
      if (!fame[e.slug][kind]) fame[e.slug][kind] = { id: person.id, l: person.l, t: person.t, w: person.w }
    }
  }
}
// Names borne by fictional characters (data/characters.json, from scripts/fetch-characters.mjs): already matched to a slug.
const characters = readJson(join(ROOT, 'data/characters.json')) || {}
const slugs = new Set(master.map(e => e.slug))
for (const universe of FICTION) {
  for (const who of characters[universe]?.people || []) {
    if (!slugs.has(who.slug)) continue
    fame[who.slug] ||= {}
    if (!fame[who.slug][universe]) fame[who.slug][universe] = { id: who.id, links: who.links, l: who.l, t: who.t, w: who.w }
  }
}
for (const e of master) if (fame[e.slug]) e.k = FAME.filter(k => fame[e.slug][k])

// Official rankings of newborn names per country (data/official/<lang>.json).
const official = {}
// "Sophia/Sofia" and "Matt(h)eo/Mat(h)eo" are several spellings sharing one place; ISTAT writes a final accent as an apostrophe.
const spellings = raw => raw.split('/').flatMap(x => (/\(.\)/.test(x) ? [x.replace(/\((.)\)/g, '$1'), x.replace(/\(.\)/g, '')] : [x]))
  .map(x => x.trim().replace(/([aeiou])'$/, (m, v) => ({ a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù' })[v]))
for (const l of LOCALES) {
  const o = readJson(join(ROOT, `data/official/${l}.json`))
  if (!o || !o.latest) continue
  const place = (list, g) => { const m = new Map(); list.forEach((raw, i) => { for (const sp of spellings(raw)) { const e = findEntry(sp, g); if (e && !m.has(e.slug)) m.set(e.slug, i + 1) } }); return m }
  const out = { country: l, source: o.source, url: o.sourceUrl, secondary: !!o.secondary, year: o.latest.year, prevYear: o.previous?.year || null, f: [], m: [], missing: [] }
  for (const [g, key] of [['f', 'girls'], ['m', 'boys']]) {
    const now = place(o.latest[key] || [], g), before = place(o.previous?.[key] || [], g)
    const hadBefore = (o.previous?.[key] || []).length > 0
    o.latest[key].forEach(raw => { if (!spellings(raw).some(sp => findEntry(sp, g))) out.missing.push(raw) })
    for (const [slug, rank] of now) {
      const prev = before.get(slug) || 0
      out[g].push([slug, rank, prev])
      const e = entryBySlug.get(slug)
      e.r ||= {}
      // A name on both lists keeps its better place.
      if (!e.r[l] || rank < e.r[l][0]) e.r[l] = [rank, prev ? Math.max(0, prev - rank) : hadBefore ? NEW_ENTRY : 0, g]
    }
  }
  official[l] = out
}

// How common each name is in the United States, from the births the Social Security Administration counts
// (data/stats/en.json). The site speaks to American parents, so there "popular" means popular there: a name that is
// everywhere in Spain and on a dozen American babies a year is a rare one.
// Cultures whose names keep their own list even when they are common in the United States: not mixed into the default deck.
const APART = ['spanish', 'basque', 'catalan', 'galician', 'portuguese']
const american = readJson(join(ROOT, 'data/stats/en.json'))
if (american) {
  const sexes = readJson(join(ROOT, 'data/stats/en-gender.json')) || {} // scripts/us-gender.py
  const recordsOf = slug => { const r = american.names[slug]; return !r ? [] : 'n' in r ? [r] : Object.values(r) }
  for (const e of master) {
    const records = recordsOf(e.slug)
    const births = Math.max(0, ...records.map(r => r.last?.[1] || 0)), ever = Math.max(0, ...records.map(r => r.n))
    let p = births >= 2500 ? 5 : births >= 700 ? 4 : births >= 150 ? 3 : births >= 20 ? 2 : 1
    // Everybody knows a Jennifer or a Gary, however few babies get the name now.
    p = Math.max(p, ever >= 250000 ? 4 : ever >= 40000 ? 3 : 1)
    e.us = [p, births, births >= 1000 && !APART.includes(e.c[0]) ? 1 : 0]
    if (sexes[e.slug]) e.g.en = sexes[e.slug]
    // A birth certificate in most states takes no accents, and the SSA prints none: Nora, not Nóra; Lucia, not Lucía.
    const name = e.f.en || e.f._, plain = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    if (births >= 100 && plain !== name) e.f.en = plain
  }
}

mkdirSync(join(ROOT, 'src/data'), { recursive: true })
mkdirSync(join(ROOT, 'public/data'), { recursive: true })
writeFileSync(join(ROOT, 'src/data/master.json'), JSON.stringify(master))
writeFileSync(join(ROOT, 'src/data/fame.json'), JSON.stringify(fame))
writeFileSync(join(ROOT, 'src/data/official.json'), JSON.stringify(official))
writeFileSync(idsPath, JSON.stringify(ids))

// Each language sees its own cultures first, so an English reader meets Sophia as an English name.
const homeFirst = (cs, l) => [...cs.filter(c => LOCALE_CULTURES[l].includes(c)), ...cs.filter(c => !LOCALE_CULTURES[l].includes(c))]
for (const l of PUBLISHED) {
  const rows = master.map(e => [
    e.id, e.slug, e.f[l] || e.f._, e.g[l] || e.g._, ROOTS.indexOf(e.root), homeFirst(e.c, l).map(c => CULTURES.indexOf(c)), (l === 'en' && e.us?.[0]) || e.p,
    e.t.map(t => TAGS.indexOf(t)), e.s, e.m[l],
    e.c.some(c => LOCALE_CULTURES[l].includes(c)) ? 2 : e.c.includes('intl') || (l === 'en' && e.us?.[2]) ? 1 : 0,
    (e.k || []).map(k => FAME.indexOf(k)), e.r?.[l]?.[0] || 0, e.r?.[l]?.[1] || 0, e.r?.[l]?.[2] || '', l === 'en' ? e.us?.[1] || 0 : 0,
  ])
  writeFileSync(join(ROOT, `public/data/names.${l}.json`), JSON.stringify(rows))
}

const count = (fn) => master.filter(fn).length
console.log(`files ${stats.files} · lines ${stats.lines} · rejected ${stats.bad} · merged duplicates ${stats.merged} · split by gender ${stats.split || 0}`)
console.log(`names ${master.length} · girls ${count(e => e.g._ === 'f')} · boys ${count(e => e.g._ === 'm')} · unisex ${count(e => e.g._ === 'u')}`)
console.log('native per language: ' + LOCALES.map(l => `${l} ${count(e => e.c.includes('intl') || e.c.some(c => LOCALE_CULTURES[l].includes(c)))}`).join(' · '))
console.log('famous kinds: ' + FAME.map(k => `${k} ${count(e => (e.k || []).includes(k))}`).join(' · '))
for (const [l, o] of Object.entries(official)) console.log(`official ${l} ${o.year}: girls ${o.f.length} · boys ${o.m.length}` + (o.missing.length ? ` · not in the database: ${o.missing.join(', ')}` : ''))
if (bad.length) {
  writeFileSync(join(ROOT, 'data/rejected.txt'), bad.join('\n') + '\n')
  console.log(`rejected lines listed in data/rejected.txt (first 5):\n  ${bad.slice(0, 5).join('\n  ')}`)
}
