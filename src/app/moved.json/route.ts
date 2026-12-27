import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { ALL_LOCALES, LOCALES, SEGMENTS, paths, type Locale } from '@/i18n/config'
import { listByKey, allLists } from '@/lib/lists'
import { monthSlug } from '@/lib/saints'
import { blogPath, posts } from '@/lib/blog'

export const dynamic = 'force-static'

// Where every address that is no longer published leads. The site had six languages until 27-12-2026; now it is in
// English, and an old link has to open the same page in it, not an error. scripts/build-cf.mjs turns this into the
// `_redirects` of each old language's Worker and of the English one; the file itself is not uploaded.
//
// Exact addresses first, then patterns, and no two patterns that match the same address: with a general `/es/*` in the
// file, Cloudflare used it even when `/es/nombres/*` came before (27-12-2026).
const TO: Locale = 'en'

/** The articles that were about Spain, by the file name of the Spanish original, and the one that now answers the closest question. */
const ARTICLES: Record<string, string> = {
  'apps-elegir-nombre-bebe-pareja-sin-instalar': 'baby-name-apps-for-couples-without-downloading',
  'como-elegir-nombre-bebe-en-pareja-sin-discutir': 'how-to-choose-a-baby-name-as-a-couple-without-arguing',
  'prueba-de-la-ultima-letra-nombre-bebe-y-apellido': 'last-letter-test-baby-name-and-last-name',
  'prueba-de-la-semana-nombre-del-bebe': 'one-week-test-baby-name',
  'nombres-de-nino-que-mas-suben-en-espana': 'fastest-rising-baby-names-2025',
  'nombres-de-nina-que-mas-suben-en-espana': 'fastest-rising-baby-names-2025',
  'nombres-de-nino-de-cuatro-letras-mas-puestos-desde-2020': 'four-letter-baby-names',
  'nombres-de-nina-de-cuatro-letras-mas-puestos-desde-2020': 'four-letter-baby-names',
  'nombres-de-abuela-que-ya-casi-no-se-ponen': 'grandma-names-coming-back',
  'nombres-mas-puestos-desde-2020-en-espana': 'most-popular-baby-names-2025-usa',
  'nombres-de-nina-modernos-mas-puestos': 'most-popular-baby-names-2025-usa',
}
/** Lists of the English site whose address changed: British words became American ones. */
const RENAMED_LISTS = ['baby', 'girl', 'boy'].map(who => [`${who}-names-of-famous-footballers`, `${who}-names-of-famous-soccer-players`])
/** Articles of the English blog whose address changed. */
const RENAMED: Record<string, string> = { 'last-letter-test-baby-name-and-surname': 'last-letter-test-baby-name-and-last-name' }

const archived = (l: string) => {
  const dir = join(process.cwd(), 'content/blog/archive', l)
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter(f => f.endsWith('.md')).map(f => {
    const slug = f.slice(0, -3)
    return { slug, ref: readFileSync(join(dir, f), 'utf8').match(/^ref:\s*(\S+)/m)?.[1] || slug }
  })
}

export function GET() {
  const live = new Set(posts(TO).map(p => p.slug))
  const article = (ref: string) => (ARTICLES[ref] && live.has(ARTICLES[ref]) ? blogPath(TO, ARTICLES[ref]) : blogPath(TO))
  const out: Record<string, [string, string][]> = {}
  for (const l of ALL_LOCALES) {
    const rules: [string, string][] = []
    const add = (from: string, to: string) => { if (from !== to) rules.push([from, to]) }
    if ((LOCALES as readonly string[]).includes(l)) {
      for (const [from, to] of Object.entries(RENAMED)) add(blogPath(l, from), blogPath(l, to))
      for (const [from, to] of RENAMED_LISTS) add(paths.list(l, from), paths.list(l, to))
      for (const { slug, ref } of archived(l)) add(blogPath(l, slug), article(ref))
      out[l] = rules
      continue
    }
    const to = SEGMENTS[TO], from = SEGMENTS[l]
    // Links typed or shared with a slash at the end count too; the sections have it covered by their patterns.
    const both = (path: string, target: string) => { add(path, target); add(`${path}/`, target) }
    both(paths.home(l), paths.home(TO))
    both(paths.app(l), paths.app(TO))
    both(paths.vote(l), paths.vote(TO))
    both(`/${l}/panel`, `/${TO}/panel`)
    add(`/${l}/manifest.webmanifest`, `/${TO}/manifest.webmanifest`)
    for (const page of ['names', 'lists', 'privacy', 'saints', 'legal', 'cookies', 'terms', 'gift'] as const) both(`/${l}/${from[page]}`, `/${TO}/${to[page]}`)
    for (const x of allLists(l)) add(paths.list(l, x.slug), listByKey(TO, x.key) ? paths.list(TO, listByKey(TO, x.key)!.slug) : paths.lists(TO))
    for (let m = 1; m <= 12; m++) add(paths.saintsMonth(l, monthSlug(l, m)), paths.saintsMonth(TO, monthSlug(TO, m)))
    for (const { slug, ref } of archived(l)) add(blogPath(l, slug), article(ref))
    // Patterns: a name keeps its address in every language; the rest goes to the front page of its section.
    add(`/${l}/${from.names}/*`, `/${TO}/${to.names}/:splat`)
    add(`/${l}/${from.lists}/*`, paths.lists(TO))
    add(`/${l}/${from.saints}/*`, paths.saints(TO))
    add(`/${l}/blog/*`, blogPath(TO))
    if (l === 'es') add('/es/datos/*', blogPath(TO))
    add(`/${l}/blog`, blogPath(TO))
    out[l] = [...rules.filter(([p]) => !p.includes('*')), ...rules.filter(([p]) => p.includes('*'))]
  }
  return Response.json(out)
}
