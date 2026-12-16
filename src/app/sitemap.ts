import type { MetadataRoute } from 'next'
import { LOCALES, HREFLANG, SITE_URL, paths, sitemapIds, type Locale } from '@/i18n/config'
import { allNames } from '@/lib/names'
import { allLists, listByKey } from '@/lib/lists'
import { dayPages, daySlug, hasDayPage, monthSlug } from '@/lib/saints'
import { STUDY } from '@/lib/study'
import { blogPath, hasBlog, posts, versionPath } from '@/lib/blog'
import { GIFT_UPDATED } from '@/i18n/gift'
import UPDATED from '@/lib/updated.json'

export const dynamic = 'force-static'

// Three sitemaps per language: /sitemap/es.xml, /sitemap/es-top.xml, /sitemap/es-names.xml…
export function generateSitemaps() {
  return sitemapIds().map(id => ({ id }))
}

// <lastmod> is the day the content last changed (scripts/updated.mjs), never the day of the build: the site is built
// every morning, and a date that moves daily on every page is a date no search engine believes.
const day = (iso: string) => new Date(iso + 'T08:00:00Z')
const latest = (...days: string[]) => day(days.sort().at(-1)!)
/** A name earns the short sitemap when it belongs to the language and is in real use there. */
const isTop = (n: { home: boolean; pop: number }) => n.home && n.pop >= 3

const u = (p: string) => SITE_URL + p
function langs(build: (l: Locale) => string | null) {
  const out: Record<string, string> = {}
  for (const l of LOCALES) { const p = build(l); if (p) out[HREFLANG[l]] = u(p) }
  return { languages: out }
}

export default async function sitemap({ id }: { id: string }): Promise<MetadataRoute.Sitemap> {
  const [code, part = ''] = String(id).split('-')
  const l = (LOCALES as readonly string[]).includes(code) ? (code as Locale) : 'en'
  if (part) {
    const lastModified = day(UPDATED.names)
    return allNames(l).filter(n => isTop(n) === (part === 'top')).map(n => ({
      url: u(paths.name(l, n.slug)), lastModified, changeFrequency: 'monthly' as const, priority: part === 'top' ? 0.7 : 0.5,
      alternates: langs(o => paths.name(o, n.slug)),
    }))
  }
  const site = day(UPDATED.site), saints = day(UPDATED.saints), lists = latest(UPDATED.site, UPDATED.names)
  const blog = posts(l)
  return [
    { url: u(paths.home(l)), lastModified: site, changeFrequency: 'weekly', priority: 1, alternates: langs(paths.home) },
    { url: u(paths.app(l)), lastModified: site, changeFrequency: 'monthly', priority: 0.9, alternates: langs(paths.app) },
    { url: u(paths.names(l)), lastModified: lists, changeFrequency: 'weekly', priority: 0.9, alternates: langs(paths.names) },
    { url: u(paths.lists(l)), lastModified: lists, changeFrequency: 'weekly', priority: 0.9, alternates: langs(paths.lists) },
    { url: u(paths.saints(l)), lastModified: saints, changeFrequency: 'monthly', priority: 0.7, alternates: langs(paths.saints) },
    { url: u(paths.gift(l)), lastModified: day(GIFT_UPDATED), changeFrequency: 'monthly', priority: 0.7, alternates: langs(paths.gift) },
    { url: u(paths.privacy(l)), lastModified: site, changeFrequency: 'yearly', priority: 0.2, alternates: langs(paths.privacy) },
    // The legal notice is left out on purpose: it is not meant to be found through a search engine.
    { url: u(paths.cookies(l)), lastModified: site, changeFrequency: 'yearly', priority: 0.1, alternates: langs(paths.cookies) },
    { url: u(paths.terms(l)), lastModified: site, changeFrequency: 'yearly', priority: 0.1, alternates: langs(paths.terms) },
    ...(l === 'es' ? [{ url: u(STUDY.path), lastModified: lists, changeFrequency: 'monthly' as const, priority: 0.8 }] : []),
    ...(hasBlog(l) ? [
      { url: u(blogPath(l)), lastModified: latest(...blog.map(p => p.updated)), changeFrequency: 'daily' as const, priority: 0.8, alternates: langs(o => (hasBlog(o) ? blogPath(o) : null)) },
      ...blog.map(p => ({ url: u(blogPath(l, p.slug)), lastModified: day(p.updated), changeFrequency: 'monthly' as const, priority: 0.8, alternates: langs(versionPath(p)) })),
    ] : []),
    ...Array.from({ length: 12 }, (_, i) => ({
      url: u(paths.saintsMonth(l, monthSlug(l, i + 1))), lastModified: saints, changeFrequency: 'monthly' as const, priority: 0.6,
      alternates: langs(o => paths.saintsMonth(o, monthSlug(o, i + 1))),
    })),
    ...dayPages(l).map(x => ({
      url: u(paths.saintsDay(l, daySlug(l, x.month, x.day))), lastModified: saints, changeFrequency: 'monthly' as const, priority: 0.5,
      alternates: langs(o => hasDayPage(o, x.month, x.day) ? paths.saintsDay(o, daySlug(o, x.month, x.day)) : null),
    })),
    ...allLists(l).map(x => ({
      url: u(paths.list(l, x.slug)), lastModified: lists, changeFrequency: 'weekly' as const, priority: 0.8,
      alternates: langs(o => { const y = listByKey(o, x.key); return y ? paths.list(o, y.slug) : null }),
    })),
  ]
}
