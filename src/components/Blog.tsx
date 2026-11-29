import type { Locale } from '@/i18n/config'
import { KIND_LABEL, blogPath, longDate, type Block, type Post } from '@/lib/blog'
import { inline } from '@/lib/study'

/** The list of articles: the index of the blog, "more articles" under each one, and the latest on the home page. */
export function PostList({ lang, items, level = 2 }: { lang: Locale; items: Post[]; level?: 2 | 3 }) {
  const H = level === 2 ? 'h2' : 'h3'
  return (
    <ul className="posts">
      {items.map(p => (
        <li key={p.slug}>
          <a href={blogPath(lang, p.slug)}>
            <span className="chip">{KIND_LABEL[p.kind]}</span>
            <H>{p.title}</H>
            <p>{p.description}</p>
            <time dateTime={p.date}>{longDate(p.date)}</time>
          </a>
        </li>
      ))}
    </ul>
  )
}

/** The body of an article. Tables scroll sideways on a phone, as on the study page. */
export function PostBody({ blocks }: { blocks: Block[] }) {
  let table = 0
  return (
    <div className="prose prose--post">
      {blocks.map((b, i) => {
        if (b.t === 'p') return <p key={i}>{inline(b.text)}</p>
        if (b.t === 'h2') return <h2 key={i} id={b.id}>{inline(b.text)}</h2>
        if ('items' in b) { const List = b.t; return <List key={i}>{b.items.map((x, j) => <li key={j}>{inline(x)}</li>)}</List> }
        const id = `tabla-${++table}`
        return (
          <figure key={i} className="datatable">
            {b.caption ? <figcaption id={id}>{inline(b.caption)}</figcaption> : null}
            <div className="datatable-scroll" tabIndex={0} role="region" aria-labelledby={b.caption ? id : undefined} aria-label={b.caption ? undefined : 'Tabla'}>
              <table>
                <thead><tr>{b.head.map((h, j) => <th key={j} scope="col" className={b.right[j] ? 'r' : undefined}>{inline(h)}</th>)}</tr></thead>
                <tbody>{b.rows.map((row, r) => <tr key={r}>{row.map((c, j) => <td key={j} className={b.right[j] ? 'r' : undefined}>{inline(c)}</td>)}</tr>)}</tbody>
              </table>
            </div>
            {b.note ? <p className="note muted">{inline(b.note)}</p> : null}
          </figure>
        )
      })}
    </div>
  )
}
