import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SITE_NAME, STUDY, paths } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { BLOG, KIND_LABEL, blogPath, longDate, post, posts } from '@/lib/blog'
import { abs, breadcrumbLd, jsonLd, pageMeta } from '@/lib/seo'
import { shotSrc } from '@/components/Phone'
import { Crumbs } from '@/components/Chrome'
import { Faq } from '@/components/Faq'
import { PostBody, PostList } from '@/components/Blog'

// One article of the blog. Spanish only for now (see src/lib/blog.tsx).
type Props = { params: Promise<{ lang: string; slug: string }> }

export const dynamicParams = false
export function generateStaticParams() {
  return BLOG.langs.flatMap(lang => posts(lang).map(p => ({ lang, slug: p.slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  const p = lang === 'es' ? post('es', slug) : undefined
  if (!p) return {}
  const meta = pageMeta('es', { title: p.title, description: p.description, path: l => (l === 'es' ? blogPath('es', p.slug) : null) })
  return { ...meta, openGraph: { ...meta.openGraph, type: 'article', publishedTime: p.date, modifiedTime: p.updated } }
}

export default async function BlogPost({ params }: Props) {
  const { lang, slug } = await params
  const p = lang === 'es' ? post('es', slug) : undefined
  if (!p) notFound()
  const d = getDict('es')
  const url = abs(blogPath('es', p.slug))
  const publisher = { '@type': 'Organization', name: SITE_NAME, url: abs('/es'), logo: abs('/icon-512.png') }
  const ld = [
    breadcrumbLd([{ name: SITE_NAME, path: paths.home('es') }, { name: BLOG.nav, path: blogPath('es') }, { name: p.title, path: blogPath('es', p.slug) }]),
    {
      '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.description, inLanguage: 'es',
      datePublished: p.date, dateModified: p.updated, mainEntityOfPage: url, author: publisher, publisher, image: abs('/icon-512.png'), wordCount: p.words,
      ...(p.video ? { video: { '@type': 'VideoObject', name: p.title, description: p.description, uploadDate: p.date, contentUrl: p.video, thumbnailUrl: abs('/icon-512.png') } } : null),
    },
  ]
  // Three more to read: the same kind first, then the newest.
  const more = posts('es').filter(x => x.slug !== p.slug).sort((a, b) => Number(b.kind === p.kind) - Number(a.kind === p.kind)).slice(0, 3)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <article>
        <section className="page-hero page-hero--study">
          <div className="container">
            <Crumbs items={[{ name: SITE_NAME, href: paths.home('es') }, { name: BLOG.nav, href: blogPath('es') }, { name: KIND_LABEL[p.kind] }]} />
            <h1>{p.title}</h1>
            <p className="lead">{p.lead}</p>
            <p className="study-meta">
              <time dateTime={p.date}>{longDate(p.date)}</time>
              {p.updated !== p.date ? <> · Actualizado el <time dateTime={p.updated}>{longDate(p.updated)}</time></> : null}
              {p.kind === 'dato' ? <> · Cifras del INE: <a href={STUDY.path}>tablas y método</a></> : null}
            </p>
          </div>
        </section>

        <section className="section section--tight">
          <div className="container">
            <PostBody blocks={p.blocks} />
            {p.video ? <p className="post-video"><a href={p.video} rel="noopener">Ver este dato en vídeo en YouTube</a></p> : null}
          </div>
        </section>

        <Faq id="h-preguntas" title="Preguntas frecuentes" items={p.faq} small />

        <section className="section section--tight">
          <div className="container">
            <div className="cta cta--shot">
              <div className="cta-shot"><img src={shotSrc('es', 'swipe')} alt="" width={780} height={1688} loading="lazy" decoding="async" /></div>
              <div>
                <h2>{d.vote.ctaH}</h2>
                <p>{d.vote.ctaP}</p>
              </div>
              <a className="btn" href={paths.app('es')}>{d.vote.cta}</a>
            </div>
          </div>
        </section>
      </article>

      {more.length ? (
        <section className="section section--tight" aria-labelledby="h-mas">
          <div className="container">
            <h2 id="h-mas" className="h-sm">Más artículos</h2>
            <PostList lang="es" items={more} level={3} />
          </div>
        </section>
      ) : null}
    </>
  )
}
