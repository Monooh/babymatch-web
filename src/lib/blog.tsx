// The blog (/en/blog): one Markdown file per article in content/blog/en/, read at build time. Three kinds of article
// share it: figures about names (`dato`, from the Social Security Administration), a guide (`guia`) and a comparison
// of ways to choose a name (`comparativa`). The format and the rules are in content/blog/LEEME.md; `npm run
// blog:check` runs the same checks before a push. What was written about Spain is in content/blog/archive.
import 'server-only'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LOCALES, SEGMENTS, type Locale } from '@/i18n/config'
import { BLOG_WORDS } from '@/i18n/blog'
import { getName } from './names'
import type { N } from './model'
import { LANGS, NAME_SEG, parsePost, ssaTables } from './blog-parse.mjs'

export type { Block, Kind, Post } from './blog-parse.mjs'
import type { Lang, Post } from './blog-parse.mjs'

/** The Social Security page the figures come from: the outside source every data article names. */
export const SSA_URL = 'https://www.ssa.gov/oact/babynames/'
export const blogWords = (l: Locale) => BLOG_WORDS[l] || BLOG_WORDS.en
export const blogPath = (l: Locale, slug?: string) => `/${l}/blog${slug ? '/' + slug : ''}`

for (const l of LANGS) if (NAME_SEG[l] !== SEGMENTS[l].names) throw new Error(`blog-parse.mjs has "${NAME_SEG[l]}" for the name pages in ${l}, and the site "${SEGMENTS[l].names}"`)
const written = (l: Locale): l is Lang => (LOCALES as readonly string[]).includes(l) && (LANGS as readonly string[]).includes(l)

const dirOf = (l: Locale) => join(process.cwd(), 'content', 'blog', l)
const filesOf = (l: Locale) => (existsSync(dirOf(l)) ? readdirSync(dirOf(l)).filter(f => f.endsWith('.md') && f !== 'LEEME.md') : [])
const nameLink = (l: Locale) => new RegExp(`\\]\\(/${l}/${SEGMENTS[l].names}/([^/#?)\\s]+)\\)`, 'g')
const cache = new Map<Locale, Post[]>()

/** Every article of a language, the newest first. An article dated in the future waits for the build of its day. */
export function posts(l: Locale): Post[] {
  if (cache.has(l)) return cache.get(l)!
  if (!written(l)) return []
  const ssa = ssaTables(readFileSync(join(process.cwd(), 'data/stats/en.json'), 'utf8'))
  const today = new Date().toISOString().slice(0, 10)
  const all = filesOf(l).map(f => {
    const text = readFileSync(join(dirOf(l), f), 'utf8')
    const post = parsePost(text, f.slice(0, -3), ssa, l)
    // A link to a name page that does not exist is a broken link on the live site: better no build than that.
    for (const m of text.matchAll(nameLink(l))) if (!getName(l, m[1])) throw new Error(`blog/${l}/${post.slug}.md links to the name page "${m[1]}", and there is no such page`)
    return post
  })
  const out = all.filter(p => p.date <= today).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  cache.set(l, out)
  return out
}
export const post = (l: Locale, slug: string) => posts(l).find(p => p.slug === slug)
export const hasBlog = (l: Locale) => posts(l).length > 0

/** The address of an article, for the pages that ask for it language by language: each article is in one. */
export const versionPath = (p: Post) => (l: Locale) => (l === p.lang ? blogPath(l, p.slug) : null)

/** The names an article links to, in the order it mentions them: the strip of name chips under it. */
export function postNames(p: Post, limit = 12): N[] {
  const l = p.lang as Locale
  const said = p.blocks.map(b => (b.t === 'table' ? b.rows.flat().join(' ') : b.t === 'bars' ? b.rows.map(r => r.label).join(' ') : 'items' in b ? b.items.flat().join(' ') : 'text' in b ? b.text : '')).join(' ')
  const out = new Map<string, N>()
  for (const m of (p.lead + ' ' + said).matchAll(nameLink(l))) { const n = getName(l, m[1]); if (n && !out.has(n.slug)) out.set(n.slug, n) }
  return [...out.values()].slice(0, limit)
}

/** The picture an article shares: its cover, drawn by scripts/blog-covers.mjs before the build. Null where it was not drawn. */
export const coverImage = (p: Post) => (existsSync(join(process.cwd(), 'public', 'og', 'blog', p.lang, p.slug + '.png')) ? `/og/blog/${p.lang}/${p.slug}.png` : null)

/** "December 27, 2026" */
export const longDate = (l: Locale, iso: string) => new Intl.DateTimeFormat(l === 'en' ? 'en-US' : l, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'))
