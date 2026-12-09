import type { MetadataRoute } from 'next'
import { LOCALES, SITE_URL, paths, sitemapIds } from '@/i18n/config'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  return {
    // The legal notice shows the owner's postal address, as the law requires. No crawler has a reason to read it.
    // Nor the app opened with a name to like (`?n=…&like=1`, the button on every name's page): it is the app itself,
    // already listed without the question mark, and a crawler following those links opens it tens of thousands of times.
    rules: { userAgent: '*', allow: '/', disallow: [...LOCALES.map(l => paths.legal(l)), ...LOCALES.map(l => paths.app(l) + '?')] },
    sitemap: sitemapIds().map(id => `${SITE_URL}/sitemap/${id}.xml`),
    host: SITE_URL,
  }
}
