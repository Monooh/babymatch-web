import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LOCALES, SITE_NAME, isLocale, paths } from '@/i18n/config'
import { blogPath, blogWords, hasBlog, posts } from '@/lib/blog'
import { abs, breadcrumbLd, jsonLd, pageMeta } from '@/lib/seo'
import { Crumbs } from '@/components/Chrome'
import { PostList } from '@/components/Blog'

// The index of the blog, in every language that has articles.
type Props = { params: Promise<{ lang: string }> }

export const dynamicParams = false
export function generateStaticParams() {
  return LOCALES.filter(hasBlog).map(lang => ({ lang }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang) || !hasBlog(lang)) return {}
  const W = blogWords(lang)
  return pageMeta(lang, { title: W.metaTitle, description: W.metaDesc, path: l => (hasBlog(l) ? blogPath(l) : null) })
}

export default async function BlogIndex({ params }: Props) {
  const { lang } = await params
  if (!isLocale(lang) || !hasBlog(lang)) notFound()
  const W = blogWords(lang)
  const all = posts(lang)
  const ld = [
    breadcrumbLd([{ name: SITE_NAME, path: paths.home(lang) }, { name: W.nav, path: blogPath(lang) }]),
    {
      '@context': 'https://schema.org', '@type': 'Blog', name: W.name, description: W.metaDesc, url: abs(blogPath(lang)), inLanguage: lang,
      blogPost: all.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: abs(blogPath(lang, p.slug)), datePublished: p.date, dateModified: p.updated })),
    },
  ]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <section className="page-hero page-hero--study">
        <div className="container">
          <Crumbs items={[{ name: SITE_NAME, href: paths.home(lang) }, { name: W.nav }]} />
          <h1>{W.h1}</h1>
          <p className="lead">{W.lead}</p>
        </div>
      </section>
      <section className="section section--tight">
        <div className="container">
          <PostList lang={lang} items={all} lead />
        </div>
      </section>
    </>
  )
}
