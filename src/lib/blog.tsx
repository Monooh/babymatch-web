// The blog (/<lang>/blog): one Markdown file per article in content/blog/<lang>/, read at build time. Three kinds of
// article share it: a figure about names (`dato`, from the INE files of the study page), a guide (`guia`) and a
// comparison of ways to choose a name (`comparativa`). An article is written in Spanish and translated: the other
// five carry `ref`, the file name of the Spanish one, which is how the pages know they are the same article.
// The format and the rules are in content/blog/LEEME.md; `npm run blog:check` runs the same checks before a push.
import 'server-only'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LOCALES, SEGMENTS, STUDY, type Locale } from '@/i18n/config'
import { BLOG_WORDS } from '@/i18n/blog'
import { getName } from './names'
import type { N } from './model'
import { NAME_SEG, STUDY_PATH, ineTables, parsePost } from './blog-parse.mjs'

export type { Block, Kind, Post } from './blog-parse.mjs'
import type { Post } from './blog-parse.mjs'

/** The INE page the figures come from: the outside source every data article names. */
export const INE_URL = 'https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177009&menu=resultados&idp=1254735572981'
export const blogWords = (l: Locale) => BLOG_WORDS[l]
export const blogPath = (l: Locale, slug?: string) => `/${l}/blog${slug ? '/' + slug : ''}`

for (const l of LOCALES) if (NAME_SEG[l] !== SEGMENTS[l].names) throw new Error(`blog-parse.mjs has "${NAME_SEG[l]}" for the name pages in ${l}, and the site "${SEGMENTS[l].names}"`)
if (STUDY_PATH !== STUDY.path) throw new Error('blog-parse.mjs and the site disagree on the address of the study page')

const dirOf = (l: Locale) => join(process.cwd(), 'content', 'blog', l)
const filesOf = (l: Locale) => (existsSync(dirOf(l)) ? readdirSync(dirOf(l)).filter(f => f.endsWith('.md') && f !== 'LEEME.md') : [])
const nameLink = (l: Locale) => new RegExp(`\\]\\(/${l}/${SEGMENTS[l].names}/([^/#?)\\s]+)\\)`, 'g')
const cache = new Map<Locale, Post[]>()

/** Every article of a language, the newest first. An article dated in the future waits for the build of its day. */
export function posts(l: Locale): Post[] {
  if (cache.has(l)) return cache.get(l)!
  const ine = ineTables(readFileSync(join(process.cwd(), 'public', STUDY.files, 'nombres-con-1000-personas-o-mas.csv'), 'utf8'))
  const originals = new Set(filesOf('es').map(f => f.slice(0, -3)))
  const refs = new Map<string, string>()
  const today = new Date().toISOString().slice(0, 10)
  const all = filesOf(l).map(f => {
    const text = readFileSync(join(dirOf(l), f), 'utf8')
    const post = parsePost(text, f.slice(0, -3), ine, l)
    // A link to a name page that does not exist is a broken link on the live site: better no build than that.
    for (const m of text.matchAll(nameLink(l))) if (!getName(l, m[1])) throw new Error(`blog/${l}/${post.slug}.md links to the name page "${m[1]}", and there is no such page`)
    if (l !== 'es' && post.ref !== post.slug && !originals.has(post.ref)) throw new Error(`blog/${l}/${post.slug}.md says it translates "${post.ref}", and there is no such Spanish article`)
    if (refs.has(post.ref)) throw new Error(`blog/${l}/${post.slug}.md and ${refs.get(post.ref)}.md are the same article twice`)
    refs.set(post.ref, post.slug)
    return post
  })
  const out = all.filter(p => p.date <= today).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  cache.set(l, out)
  return out
}
export const post = (l: Locale, slug: string) => posts(l).find(p => p.slug === slug)
export const hasBlog = (l: Locale) => posts(l).length > 0

/** The address of the same article in another language, or null where it has not been translated. */
export const versionPath = (p: Post) => (l: Locale) => {
  const x = posts(l).find(y => y.ref === p.ref)
  return x ? blogPath(l, x.slug) : null
}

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

/** "29 de noviembre de 2026", "29 November 2026", "29. November 2026" */
export const longDate = (l: Locale, iso: string) => new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : l, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'))
