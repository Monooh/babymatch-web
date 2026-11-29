// The blog (/es/blog): one Markdown file per article in content/blog/<lang>/, read at build time. Three kinds of
// article share it: a figure about names (`dato`, from the INE files of the study page), a guide (`guia`) and a
// comparison of ways to choose a name (`comparativa`). It exists in Spanish only for now: the figures are Spain's.
// The format and the rules are in content/blog/LEEME.md; `npm run blog:check` runs the same checks before a push.
import 'server-only'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { STUDY, type Locale } from '@/i18n/config'
import { getName } from './names'
import { ineTables, parsePost } from './blog-parse.mjs'

export type { Block, Kind, Post } from './blog-parse.mjs'
import type { Post } from './blog-parse.mjs'

export const BLOG = { nav: 'Blog', title: 'Blog de BabyMatch', langs: ['es'] as Locale[] }
export const KIND_LABEL = { dato: 'Dato', guia: 'Guía', comparativa: 'Comparativa' } as const
export const hasBlog = (l: Locale) => BLOG.langs.includes(l)
export const blogPath = (l: Locale, slug?: string) => `/${l}/blog${slug ? '/' + slug : ''}`

const cache = new Map<Locale, Post[]>()

/** Every article of a language, the newest first. An article dated in the future waits for the build of its day. */
export function posts(l: Locale): Post[] {
  if (cache.has(l)) return cache.get(l)!
  const dir = join(process.cwd(), 'content', 'blog', l)
  if (!hasBlog(l) || !existsSync(dir)) return []
  const ine = ineTables(readFileSync(join(process.cwd(), 'public', STUDY.files, 'nombres-con-1000-personas-o-mas.csv'), 'utf8'))
  const today = new Date().toISOString().slice(0, 10)
  const all = readdirSync(dir).filter(f => f.endsWith('.md') && f !== 'LEEME.md').map(f => {
    const post = parsePost(readFileSync(join(dir, f), 'utf8'), f.slice(0, -3), ine)
    // A link to a name page that does not exist is a broken link on the live site: better no build than that.
    for (const link of post.links) {
      const m = link.match(new RegExp(`^/${l}/nombres/([^/#?]+)$`))
      if (m && !getName(l, m[1])) throw new Error(`blog/${post.slug}.md links to ${link}, and there is no such name page`)
    }
    return post
  })
  const out = all.filter(p => p.date <= today).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  cache.set(l, out)
  return out
}
export const post = (l: Locale, slug: string) => posts(l).find(p => p.slug === slug)

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
/** "29 de noviembre de 2026" */
export const longDate = (iso: string) => `${Number(iso.slice(8, 10))} de ${MONTHS[Number(iso.slice(5, 7)) - 1]} de ${iso.slice(0, 4)}`
