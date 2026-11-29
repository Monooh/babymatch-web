import { SITE_NAME, STUDY, paths, type Locale } from '@/i18n/config'
import { INE_URL, blogPath, blogWords, longDate, type Block, type Post } from '@/lib/blog'
import type { N } from '@/lib/model'
import { inline } from '@/lib/study'
import { t } from '@/lib/t'

/** The figure an article is about, large, on a panel in the colour of its kind. The picture of the article. */
export function Cover({ post, small }: { post: Post; small?: boolean }) {
  return (
    <p className={`cover cover--${post.kind}${small ? ' cover--sm' : ''}`}>
      <b>{post.hero[0]}</b>
      <span>{post.hero[1]}</span>
    </p>
  )
}

/** The list of articles: the index of the blog, "more articles" under each one, and the latest on the home page. */
export function PostList({ lang, items, level = 2, lead }: { lang: Locale; items: Post[]; level?: 2 | 3; lead?: boolean }) {
  const H = level === 2 ? 'h2' : 'h3'
  const W = blogWords(lang)
  return (
    <ul className={lead ? 'posts posts--lead' : 'posts'}>
      {items.map(p => (
        <li key={p.slug}>
          <a href={blogPath(lang, p.slug)}>
            <Cover post={p} small />
            <span className="post-kicker"><span className={`chip chip--${p.kind}`}>{W.kinds[p.kind]}</span><span>{t(W.minutes, { n: p.minutes })}</span></span>
            <H>{p.title}</H>
            <p>{p.description}</p>
            <time dateTime={p.date}>{longDate(lang, p.date)}</time>
          </a>
        </li>
      ))}
    </ul>
  )
}

/** The sections of an article, as links: beside the text on a wide screen, above it on a phone. */
export function Toc({ lang, post }: { lang: Locale; post: Post }) {
  const items = [...post.toc, { id: 'h-preguntas', text: post.faqTitle }]
  if (items.length < 3) return null
  return (
    <nav className="toc" aria-labelledby="h-toc">
      <h2 id="h-toc">{blogWords(lang).toc}</h2>
      <ol>{items.map(x => <li key={x.id}><a href={`#${x.id}`}>{x.text}</a></li>)}</ol>
    </nav>
  )
}

/** The body of an article. Every figure a chart draws is also written beside its bar: nothing is in the picture only. */
export function PostBody({ lang, blocks }: { lang: Locale; blocks: Block[] }) {
  const W = blogWords(lang)
  let fig = 0
  return (
    <div className="prose prose--post">
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'p': return <p key={i}>{inline(b.text)}</p>
          case 'h2': return <h2 key={i} id={b.id}>{inline(b.text)}</h2>
          case 'note': return <p key={i} className="note muted">{inline(b.text)}</p>
          case 'ul': return <ul key={i}>{b.items.map((x, j) => <li key={j}>{inline(x)}</li>)}</ul>
          case 'ol': return <ol key={i}>{b.items.map((x, j) => <li key={j}>{inline(x)}</li>)}</ol>
          case 'key': return (
            <section key={i} className="keybox" aria-labelledby="h-key">
              <h2 id="h-key">{W.key}</h2>
              <ul>{b.items.map((x, j) => <li key={j}>{inline(x)}</li>)}</ul>
            </section>
          )
          case 'stats': return (
            <ul key={i} className="figs">
              {b.items.map(([v, l], j) => <li key={j}><b><span>{v}</span></b><small>{inline(l)}</small></li>)}
            </ul>
          )
          case 'callout': return (
            <aside key={i} className="callout">
              <p>{b.label ? <strong>{b.label}. </strong> : null}{inline(b.text)}</p>
            </aside>
          )
          case 'bars': {
            const id = `fig-${++fig}`
            return (
              <figure key={i} className="barchart" aria-labelledby={b.caption ? id : undefined}>
                {b.caption ? <figcaption id={id}>{inline(b.caption)}</figcaption> : null}
                <ol>
                  {b.rows.map((r, j) => (
                    <li key={j}>
                      <span>{inline(r.label)}</span>
                      <i style={{ ['--w' as string]: (r.n / b.max).toFixed(4) }} />
                      <b>{r.value}</b>
                    </li>
                  ))}
                </ol>
                {b.note ? <p className="note muted">{inline(b.note)}</p> : null}
              </figure>
            )
          }
          default: {
            const id = `fig-${++fig}`
            // A table of words, with no column of figures, reads as one card per row on a phone.
            const cards = !b.right.some(Boolean)
            return (
              <figure key={i} className={cards ? 'datatable datatable--cards' : 'datatable'}>
                {b.caption ? <figcaption id={id}>{inline(b.caption)}</figcaption> : null}
                <div className="datatable-scroll" tabIndex={0} role="region" aria-labelledby={b.caption ? id : undefined} aria-label={b.caption ? undefined : W.table}>
                  <table>
                    <thead><tr>{b.head.map((h, j) => <th key={j} scope="col" className={b.right[j] ? 'r' : undefined}>{inline(h)}</th>)}</tr></thead>
                    <tbody>{b.rows.map((row, r) => <tr key={r}>{row.map((c, j) => <td key={j} className={b.right[j] ? 'r' : undefined} data-label={cards && j ? b.head[j] : undefined}>{inline(c)}</td>)}</tr>)}</tbody>
                  </table>
                </div>
                {b.note ? <p className="note muted">{inline(b.note)}</p> : null}
              </figure>
            )
          }
        }
      })}
    </div>
  )
}

/** The names the article talks about, each a way into its page. */
export function NameStrip({ lang, names }: { lang: Locale; names: N[] }) {
  if (names.length < 2) return null
  return (
    <section className="namestrip" aria-labelledby="h-nombres">
      <h2 id="h-nombres">{blogWords(lang).names}</h2>
      <ul>{names.map(n => <li key={n.slug}><a className={`chip chip--${n.g}`} href={paths.name(lang, n.slug)}>{n.name}</a></li>)}</ul>
    </section>
  )
}

/** Who writes and where the figures come from, with the way out to the source. */
export function SourceBox({ lang, post }: { lang: Locale; post: Post }) {
  const W = blogWords(lang)
  const data = post.kind === 'dato'
  return (
    <aside className="source">
      <img src="/logo.png" alt="" width={48} height={48} loading="lazy" decoding="async" />
      <div>
        <h2>{data ? W.sourceH : W.aboutH}</h2>
        <p>{data ? W.sourceP : W.aboutP}</p>
        {data ? (
          <p className="source-links"><a href={INE_URL} rel="noopener">{W.sourceIne}</a><a href={STUDY.path} hrefLang="es">{W.sourceStudy}</a></p>
        ) : (
          <p className="source-links"><a href={paths.home(lang)}>{SITE_NAME}</a></p>
        )}
      </div>
    </aside>
  )
}
