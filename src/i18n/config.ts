export const LOCALES = ['es', 'en', 'fr', 'de', 'it', 'pt'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://babymatch.app').replace(/\/$/, '')
export const SITE_NAME = 'BabyMatch'
/** Google Analytics 4 measurement id. Loaded by /consent.js only after the visitor accepts; empty turns it off. */
export const GA_ID = 'G-RYQMVXMSTY'

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v)
}

/** Localised URL segments: /es/nombres/lucia, /en/names/lucia, /fr/prenoms/lucia… */
export const SEGMENTS: Record<Locale, { names: string; lists: string; privacy: string; saints: string; legal: string; cookies: string; terms: string; gift: string }> = {
  es: { names: 'nombres', lists: 'listas', privacy: 'privacidad', saints: 'santoral', legal: 'aviso-legal', cookies: 'cookies', terms: 'condiciones', gift: 'regalo' },
  en: { names: 'names', lists: 'lists', privacy: 'privacy', saints: 'name-days', legal: 'legal-notice', cookies: 'cookies', terms: 'terms', gift: 'gift' },
  fr: { names: 'prenoms', lists: 'listes', privacy: 'confidentialite', saints: 'fetes', legal: 'mentions-legales', cookies: 'cookies', terms: 'conditions', gift: 'cadeau' },
  de: { names: 'vornamen', lists: 'listen', privacy: 'datenschutz', saints: 'namenstage', legal: 'impressum', cookies: 'cookies', terms: 'nutzungsbedingungen', gift: 'geschenk' },
  it: { names: 'nomi', lists: 'liste', privacy: 'privacy', saints: 'onomastici', legal: 'note-legali', cookies: 'cookie', terms: 'condizioni', gift: 'regalo' },
  pt: { names: 'nomes', lists: 'listas', privacy: 'privacidade', saints: 'santos', legal: 'aviso-legal', cookies: 'cookies', terms: 'termos', gift: 'presente' },
}

export const LOCALE_NAMES: Record<Locale, string> = {
  es: 'Español', en: 'English', fr: 'Français', de: 'Deutsch', it: 'Italiano', pt: 'Português',
}

/** BCP 47 tags used in hreflang and og:locale. */
export const HREFLANG: Record<Locale, string> = { es: 'es', en: 'en', fr: 'fr', de: 'de', it: 'it', pt: 'pt' }
export const OG_LOCALE: Record<Locale, string> = {
  es: 'es_ES', en: 'en_US', fr: 'fr_FR', de: 'de_DE', it: 'it_IT', pt: 'pt_PT',
}

/** Cultures whose names feel native to each site language (drives the default deck and "popular" lists). */
export const LOCALE_CULTURES: Record<Locale, string[]> = {
  es: ['spanish', 'basque', 'catalan', 'galician'],
  en: ['english', 'irish', 'scottish', 'welsh'],
  fr: ['french'],
  de: ['german'],
  it: ['italian'],
  pt: ['portuguese'],
}

export const paths = {
  home: (l: Locale) => `/${l}`,
  app: (l: Locale) => `/${l}/app`,
  vote: (l: Locale) => `/${l}/vote`,
  names: (l: Locale) => `/${l}/${SEGMENTS[l].names}`,
  name: (l: Locale, slug: string) => `/${l}/${SEGMENTS[l].names}/${slug}`,
  lists: (l: Locale) => `/${l}/${SEGMENTS[l].lists}`,
  list: (l: Locale, slug: string) => `/${l}/${SEGMENTS[l].lists}/${slug}`,
  privacy: (l: Locale) => `/${l}/${SEGMENTS[l].privacy}`,
  legal: (l: Locale) => `/${l}/${SEGMENTS[l].legal}`,
  cookies: (l: Locale) => `/${l}/${SEGMENTS[l].cookies}`,
  terms: (l: Locale) => `/${l}/${SEGMENTS[l].terms}`,
  gift: (l: Locale) => `/${l}/${SEGMENTS[l].gift}`,
  saints: (l: Locale) => `/${l}/${SEGMENTS[l].saints}`,
  saintsMonth: (l: Locale, month: string) => `/${l}/${SEGMENTS[l].saints}/${month}`,
  saintsDay: (l: Locale, day: string) => `/${l}/${SEGMENTS[l].saints}/${day}`,
}

/** The INE study page. Spanish only: see src/lib/study.tsx. `files` is where its CSV tables are served from. */
export const STUDY = {
  path: '/es/datos/nombres-ine',
  files: '/datos/nombres-ine',
  nav: 'Estudio: nombres y edad (INE)',
  crumb: 'Datos del INE',
  published: '2026-11-24',
} as const

/** The accounts linked from the footer. SOCIAL_LIVE hides them (if a handle is ever lost or renamed). */
export const SOCIAL_LIVE = true
export const SOCIAL = [
  { name: 'Instagram', href: 'https://www.instagram.com/babymatch.app/' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@babymatch.app' },
  { name: 'YouTube', href: 'https://www.youtube.com/@babymatchapp' },
] as const

/** The sitemaps of each language, by kind of page, so Search Console says how each kind is doing and a crawler with
 *  little time for a new site starts with what matters: `es` (home, hubs, lists, blog, name days), `es-top` (the
 *  names that language offers to search engines: src/lib/indexed.ts). Served at /sitemap/<id>.xml.
 *
 *  `es-names` is temporary: the pages taken out of the index on RETIRED_ON. A crawler has to visit a page again to
 *  read its `noindex`, and being in a sitemap with a fresh date is what makes it come. After RETIRED_UNTIL the daily
 *  build stops writing it by itself. */
export const RETIRED_ON = '2026-12-16'
export const RETIRED_UNTIL = '2027-03-01'
export const SITEMAP_PARTS = ['', '-top', ...(Date.now() < Date.parse(RETIRED_UNTIL) ? ['-names'] : [])]
export const sitemapIds = () => LOCALES.flatMap(l => SITEMAP_PARTS.map(part => l + part))
