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
// out of the index. So a language offers the names its own parents look for, and nothing else.

/** A name is offered where it belongs to the language and is in real use, where the country's official ranking has
 *  it, or where it is one of the best-known names anywhere. */
export const nameIndexed = (n: N) => (n.home && n.pop >= 3) || n.rank > 0 || n.pop >= 5

/** A list is offered when there is enough in it to choose from. */
const MIN_LIST = 15
export const listIndexed = (x: ListInfo) => x.count >= MIN_LIST

/** The page of each single day repeats what the page of its month says: the twelve months are offered, the days are not. */
export const DAYS_INDEXED = false

/** The languages in which this name, or this list, is offered: the only ones its hreflang may point to. */
export const nameIn = (slug: string) => new Set<Locale>(LOCALES.filter(l => { const n = getName(l, slug); return !!n && nameIndexed(n) }))
export const listIn = (key: ListInfo['key']) => new Set<Locale>(LOCALES.filter(l => { const x = listByKey(l, key); return !!x && listIndexed(x) }))
