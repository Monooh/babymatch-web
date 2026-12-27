import 'server-only'
import { LOCALES, type Locale } from '@/i18n/config'
import type { N } from './model'
import { getName } from './names'
import { listByKey, type ListInfo } from './lists'

// Which pages are offered to search engines. Every page stays open to visitors, to the app and to the links between
// pages; the ones left out here carry `noindex` and are not in the sitemaps that ask for a visit.
//
// Why: between 1 and 12 December 2026 Google indexed some 26,000 of our 61,000 pages, and on 13 December it stopped
// showing nearly all of them, without a manual action or a technical fault (docs/medicion.md). 9,500 names times six
// languages from one template is what its spam policies call scaled content, and the remedy they give is to keep it
// out of the index. Since 27 December the site is English only and written for the United States, so it offers the names
// American parents really give, each with its own figures from the Social Security Administration, and nothing else.

/** A name is offered when enough babies get it in the United States for it to be somebody's shortlist, or when the
 *  official top 100 has it. */
const MIN_BIRTHS = 300
export const nameIndexed = (n: N) => n.births >= MIN_BIRTHS || n.rank > 0

/** A list is offered when there is enough in it to choose from. */
const MIN_LIST = 15
export const listIndexed = (x: ListInfo) => x.count >= MIN_LIST

/** The page of each single day repeats what the page of its month says: the twelve months are offered, the days are not. */
export const DAYS_INDEXED = false

/** The published languages in which this name, or this list, is offered: the only ones its hreflang may point to. */
export const nameIn = (slug: string) => new Set<Locale>(LOCALES.filter(l => { const n = getName(l, slug); return !!n && nameIndexed(n) }))
export const listIn = (key: ListInfo['key']) => new Set<Locale>(LOCALES.filter(l => { const x = listByKey(l, key); return !!x && listIndexed(x) }))
