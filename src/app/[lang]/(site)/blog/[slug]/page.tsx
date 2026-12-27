import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LOCALES, SITE_NAME, isLocale, paths } from '@/i18n/config'
import { getDict } from '@/i18n/dict'
import { SSA_URL, blogPath, blogWords, coverImage, longDate, post, postNames, posts, versionPath } from '@/lib/blog'
import { abs, breadcrumbLd, jsonLd, pageMeta } from '@/lib/seo'
import { t } from '@/lib/t'
import { shotSrc } from '@/components/Phone'
import { Crumbs } from '@/components/Chrome'
import { Faq } from '@/components/Faq'
import { Cover, NameStrip, PostBody, PostList, SourceBox, Toc } from '@/components/Blog'

// One article of the blog. The page is laid out for the two readers it has: a person on a phone, who gets the answer,
// the figure and a chart before any long text, and an assistant, which gets the same answer as plain text under
// headings that say what each part is about.
type Props = { params: Promise<{ lang: string; slug: string }> }

/** A day of the article as a moment with its time zone: the start of that day in New York. Google reads a bare date in
 *  its own time zone and, for a video, reports it as a date without one. */
function easternDay(day: string): string {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'America/New_York', timeZoneName: 'longOffset' }).formatToParts(new Date(`${day}T12:00:00Z`))
  const offset = (parts.find(x => x.type === 'timeZoneName')?.value || '').replace('GMT', '')
  return `${day}T00:00:00${offset || '+00:00'}`
}
/** What a search engine needs to know about the YouTube video of an article: where it plays and its own still. */
function videoLd(url: string): { embedUrl: string; thumbnailUrl: string } | null {
  const id = (url.match(/(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([\w-]{11})/) || [])[1]
  return id ? { embedUrl: `https://www.youtube.com/embed/${id}`, thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } : null
}

export const dynamicParams = false
export function generateStaticParams() {
  return LOCALES.flatMap(lang => posts(lang).map(p => ({ lang, slug: p.slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  const p = isLocale(lang) ? post(lang, slug) : undefined
  if (!p || !isLocale(lang)) return {}
  const meta = pageMeta(lang, { title: p.title, description: p.description, path: versionPath(p) })
  const cover = coverImage(p)
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: 'article', publishedTime: p.date, modifiedTime: p.updated, ...(cover ? { images: [{ url: abs(cover), width: 1200, height: 630, alt: `${p.hero[0]}: ${p.hero[1]}` }] } : null) },
    ...(cover ? { twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: [abs(cover)] } } : null),
  }
}

export default async function BlogPost({ params }: Props) {
  const { lang, slug } = await params
  const p = isLocale(lang) ? post(lang, slug) : undefined
  if (!p || !isLocale(lang)) notFound()
  const d = getDict(lang)
  const W = blogWords(lang)
  const url = abs(blogPath(lang, p.slug))
  const publisher = { '@type': 'Organization', name: SITE_NAME, url: abs(paths.home(lang)), logo: abs('/icon-512.png') }
  const video = p.video ? videoLd(p.video) : null
  const ld = [
    breadcrumbLd([{ name: SITE_NAME, path: paths.home(lang) }, { name: W.nav, path: blogPath(lang) }, { name: p.title, path: blogPath(lang, p.slug) }]),
    {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, abstract: p.lead, inLanguage: lang,
      datePublished: easternDay(p.date), dateModified: easternDay(p.updated), mainEntityOfPage: url, author: publisher, publisher, image: abs(coverImage(p) || '/icon-512.png'),
      wordCount: p.words, timeRequired: `PT${p.minutes}M`, articleSection: W.kinds[p.kind],
      ...(p.kind === 'dato' ? { isBasedOn: SSA_URL } : null),
      ...(video ? { video: { '@type': 'VideoObject', name: p.title, description: p.description, uploadDate: easternDay(p.date), url: p.video, ...video } } : null),
    },
  ]
  // Three more to read: the same kind first, then the newest.
  const more = posts(lang).filter(x => x.slug !== p.slug).sort((a, b) => Number(b.kind === p.kind) - Number(a.kind === p.kind)).slice(0, 3)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <article className="post">
        <section className="page-hero page-hero--study page-hero--post">
          <div className="container post-hero">
            <div>
              <Crumbs items={[{ name: SITE_NAME, href: paths.home(lang) }, { name: W.nav, href: blogPath(lang) }, { name: W.kinds[p.kind] }]} />
              <p className="post-kicker"><span className={`chip chip--${p.kind}`}>{W.kinds[p.kind]}</span><span>{t(W.minutes, { n: p.minutes })}</span></p>
              <h1>{p.title}</h1>
              <p className="lead">{p.lead}</p>
              <p className="study-meta">
                {W.by} · <time dateTime={p.date}>{longDate(lang, p.date)}</time>
                {p.updated !== p.date ? <> · <time dateTime={p.updated}>{t(W.updated, { date: longDate(lang, p.updated) })}</time></> : null}
              </p>
            </div>
            <Cover post={p} />
          </div>
        </section>

        <section className="section section--tight">
          <div className="container post-grid">
            <Toc lang={lang} post={p} />
            <div className="post-main">
              <PostBody lang={lang} blocks={p.blocks} />
              <NameStrip lang={lang} names={postNames(p)} />
              {p.video ? <p className="post-video"><a href={p.video} rel="noopener">{W.video}</a></p> : null}
              <SourceBox lang={lang} post={p} />
            </div>
          </div>
        </section>

        <Faq id="h-preguntas" title={p.faqTitle} items={p.faq} small />

        <section className="section section--tight">
          <div className="container">
            <div className="cta cta--shot">
              <div className="cta-shot"><img src={shotSrc(lang, 'swipe')} alt="" width={780} height={1688} loading="lazy" decoding="async" /></div>
              <div>
                <h2>{d.vote.ctaH}</h2>
                <p>{d.vote.ctaP}</p>
              </div>
              <a className="btn" href={paths.app(lang)}>{d.vote.cta}</a>
            </div>
          </div>
        </section>
      </article>

      {more.length ? (
        <section className="section section--tight" aria-labelledby="h-mas">
          <div className="container">
            <h2 id="h-mas" className="h-sm">{W.more}</h2>
            <PostList lang={lang} items={more} level={3} />
          </div>
        </section>
      ) : null}
    </>
  )
}
