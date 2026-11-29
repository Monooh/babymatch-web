import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SITE_NAME, paths } from '@/i18n/config'
import { BLOG, blogPath, posts } from '@/lib/blog'
import { abs, breadcrumbLd, jsonLd, pageMeta } from '@/lib/seo'
import { Crumbs } from '@/components/Chrome'
import { PostList } from '@/components/Blog'

// The index of the blog. Spanish only for now (see src/lib/blog.tsx).
type Props = { params: Promise<{ lang: string }> }

const TITLE = 'Blog: datos y guías para elegir el nombre del bebé'
const DESCRIPTION = 'Cifras del INE sobre los nombres que se ponen y los que desaparecen en España, y guías para elegir el nombre del bebé en pareja sin discutir.'

export const dynamicParams = false
export function generateStaticParams() {
  return BLOG.langs.map(lang => ({ lang }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (lang !== 'es') return {}
  return pageMeta('es', { title: TITLE, description: DESCRIPTION, path: l => (l === 'es' ? blogPath('es') : null) })
}

export default async function BlogIndex({ params }: Props) {
  const { lang } = await params
  if (lang !== 'es') notFound()
  const all = posts('es')
  const ld = [
    breadcrumbLd([{ name: SITE_NAME, path: paths.home('es') }, { name: BLOG.nav, path: blogPath('es') }]),
    {
      '@context': 'https://schema.org', '@type': 'Blog', name: BLOG.title, description: DESCRIPTION, url: abs(blogPath('es')), inLanguage: 'es',
      blogPost: all.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: abs(blogPath('es', p.slug)), datePublished: p.date, dateModified: p.updated })),
    },
  ]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <section className="page-hero page-hero--study">
        <div className="container">
          <Crumbs items={[{ name: SITE_NAME, href: paths.home('es') }, { name: BLOG.nav }]} />
          <h1>Datos y guías para elegir el nombre del bebé</h1>
          <p className="lead">Qué nombres se ponen en España y cuáles se están quedando sin niños, con las cifras del INE, y cómo ponerse de acuerdo en pareja.</p>
        </div>
      </section>
      <section className="section section--tight">
        <div className="container">
          <PostList lang="es" items={all} />
        </div>
      </section>
    </>
  )
}
