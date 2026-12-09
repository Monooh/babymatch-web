import { HREFLANG, paths, type Locale } from '@/i18n/config'
import type { Dict } from '@/i18n/dict'
import { RANK_SOURCE, YEAR_NOW, cultureLabel, tagLabel } from '@/i18n/taxonomy'
import { listByKey, listNames, relatedLists, type ListInfo } from '@/lib/lists'
import { NEW_ENTRY, firstLetter, isFiction, parseListKey, type Fame, type Gender, type N } from '@/lib/model'
import { fameExample, fameWeight, officialFor, ranksFor } from '@/lib/people'
import { abs, breadcrumbLd, jsonLd } from '@/lib/seo'
import { FREE_LIKES } from '@/lib/premium'
import { num, t } from '@/lib/t'
import { Crumbs } from './Chrome'
import { IconHeart } from './Icons'
import { shotSrc } from './Phone'

const MAX_ON_PAGE = 400
/** A list this long is filed by first letter, with a bar to jump to each one. */
const AZ_MIN = 40
const PICKS = 6
const BARS = 5

/** The paper a list's tile is cut from: its gender when it has one, else its kind. Shared with the home rail. */
export function tileClass(key: string): string {
  const { kind, gender } = parseListKey(key)
  if (kind === 'pop' || kind === 'y') return gender === 'f' ? 'tile--f' : gender === 'm' ? 'tile--m' : 'tile--pear'
  if (gender === 'f') return 'tile--f'
  if (gender === 'm') return 'tile--m'
  if (gender === 'u') return 'tile--u'
  return kind === 'c' ? 'tile--sand' : kind === 't' ? 'tile--hill' : 'tile--pear'
}

/** The commonest values of something across the names, for a small bar chart. */
function tally<T extends string>(names: N[], of: (n: N) => T[], label: (x: T) => string): [string, number][] {
  const by = new Map<T, number>()
  for (const n of names) for (const x of of(n)) by.set(x, (by.get(x) || 0) + 1)
  return [...by].sort((a, b) => b[1] - a[1]).slice(0, BARS).map(([x, count]) => [label(x), count])
}

/** A page of names: the ones in use right now up front, the list in figures, then every name with who bears it. */
export function ListPage({ l, d, list }: { l: Locale; d: Dict; list: ListInfo }) {
  const nf = (x: number) => num(x, HREFLANG[l])
  const gLabel = (g: string) => (g === 'f' ? d.common.girl : g === 'm' ? d.common.boy : d.common.unisex)
  const listed = (items: string[]) => new Intl.ListFormat(HREFLANG[l], { style: 'long', type: 'conjunction' }).format(items)

  const { kind, value, gender: listGender } = parseListKey(list.key)
  const gendered = !!listGender
  const fame = kind === 'fame' ? (value as Fame) : null
  const ranking = kind === 'y'
  const official = officialFor(l)
  const listed0 = listNames(l, list.key)
  // A list of characters opens with the ones everybody knows (Harry, Hermione), not with the commonest names.
  const names = fame && isFiction(fame)
    ? [...listed0].sort((a, b) => fameWeight(b.slug, fame) - fameWeight(a.slug, fame) || a.name.localeCompare(b.name, l))
    : listed0
  const shown = names.slice(0, MAX_ON_PAGE)

  // Up front: a ranking's own podium; the best-known characters of a story; otherwise the names on the list that
  // parents are choosing right now, by their place in the country's latest ranking.
  const inUse = names.filter(n => n.rank > 0).sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, l))
  const byRank = !ranking && !(fame && isFiction(fame)) && inUse.length >= 3
  const picks = ranking ? shown.slice(0, gendered ? 3 : 4) : byRank ? inUse.slice(0, PICKS) : fame && isFiction(fame) ? shown.slice(0, PICKS) : []
  // A ranking carries on below its podium; every other list shows all its names again, in order.
  const rest = ranking ? shown.slice(picks.length) : shown

  const az = !ranking && kind !== 'l' && rest.length >= AZ_MIN
  const groups = new Map<string, N[]>()
  if (az) {
    for (const n of [...rest].sort((a, b) => a.name.localeCompare(b.name, l))) {
      const L = firstLetter(n.name)
      if (!groups.has(L)) groups.set(L, [])
      groups.get(L)!.push(n)
    }
  }
  const letters = [...groups.keys()].sort()

  // The same list for girls, for boys and for both: a switch at the top rather than three links at the bottom.
  const variantKeys: [string, string][] = kind === 'g'
    ? [['g:f', d.common.girl], ['g:m', d.common.boy], ['g:u', d.common.unisex]]
    : [[`${kind}:${value}`, d.common.all], [`${kind}:${value}:f`, d.common.girl], [`${kind}:${value}:m`, d.common.boy]]
  const variants = variantKeys.map(([key, label]) => ({ info: listByKey(l, key), label })).filter((x): x is { info: ListInfo; label: string } => !!x.info)
  const inSwitch = new Set(variants.map(x => x.info.key))
  const related = relatedLists(l, list.key, 12).filter(x => !inSwitch.has(x.key)).slice(0, 9)

  // The list in figures: how it splits by gender, where its names come from and what they are like.
  const charts: { title: string; rows: [string, number][]; tone: string }[] = []
  if (!gendered) {
    const count = (g: Gender) => names.filter(n => n.g === g).length
    const rows = ([[d.namesHub.girls, count('f')], [d.namesHub.boys, count('m')], [d.common.unisex, count('u')]] as [string, number][]).filter(r => r[1] > 0)
    if (rows.length > 1) charts.push({ title: d.common.gender, rows, tone: 'gender' })
  }
  if (kind !== 'c') {
    const rows = tally(names, n => n.cultures.filter(c => c !== 'intl').slice(0, 1), c => cultureLabel(c, l))
    if (rows.length >= 3) charts.push({ title: d.common.origin, rows, tone: 'origin' })
  }
  if (kind !== 't') {
    const rows = tally(names, n => n.tags, x => tagLabel(x, l))
    if (rows.length >= 3) charts.push({ title: d.common.style, rows, tone: 'style' })
  }

  /** How a name moved in the ranking since the year before: on the ranking itself and on the list of climbers. */
  const move = (n: N) => {
    if (!ranking) return null
    if (n.rise >= NEW_ENTRY) return <span className="move move--new">{d.list.isNew}</span>
    const row = ranksFor(l, n.slug).find(r => r.country === l && r.g === n.rankG)
    if (!row || !row.prevYear) return null
    if (!row.prev) return <span className="move move--new">{d.list.isNew}</span>
    const diff = row.prev - row.rank
    if (!diff) return null // most of a ranking holds its place: only the names that moved are marked
    const text = t(diff > 0 ? d.list.up : d.list.down, { n: Math.abs(diff) })
    return (
      <span className={`move num move--${diff > 0 ? 'up' : 'down'}`} title={text}>
        <span aria-hidden="true">{diff > 0 ? `▲ ${diff}` : `▼ ${-diff}`}</span>
        <span className="visually-hidden">{text}</span>
      </span>
    )
  }
  const who = (n: N) => (fame ? fameExample(l, n.slug, fame) : null)
  /** The heart beside a name: it goes onto the visitor's list right here (public/like.js). A button, never a link.
   *  The script sets its state before React looks at the page in development; in production these pages ship no React. */
  const Heart = ({ n }: { n: N }) => (
    <button type="button" className="heart" data-like={n.id} aria-pressed="false" suppressHydrationWarning aria-label={t(d.name.likeCta, { name: n.name })}><IconHeart size={22} /></button>
  )

  const Row = ({ n }: { n: N }) => {
    const person = who(n)
    const moved = move(n)
    const chip = !gendered || n.g === 'u' ? <i className={`chip chip--${n.g}`}>{gLabel(n.g)}</i> : null
    const origin = fame || kind === 'c' ? '' : cultureLabel(n.cultures[0], l)
    // Beside the name goes what tells this name from its neighbours on this list; with nothing to put there,
    // the meaning takes the place and the row stays short.
    const aside = moved || chip || origin
    return (
      <li>
        <a className="row" href={paths.name(l, n.slug)}>
          {ranking && value === 'now' && n.rank ? <span className="row-n num">{n.rank}</span> : null}
          <span className="row-main">
            <span className="row-head">
              <b>{n.name}</b>
              {aside ? <span className="row-side">{moved}{chip}{origin && !moved ? <small>{origin}</small> : null}</span> : <span className="row-gloss">{n.meaning}</span>}
            </span>
            {person ? <span className="row-who">{t(d.list.like, { person: person.name })}{person.about ? <small> · {person.about}</small> : null}</span> : null}
            {aside ? <span className="row-meaning">{n.meaning}</span> : null}
          </span>
        </a>
        <Heart n={n} />
      </li>
    )
  }

  const appHref = `${paths.app(l)}?list=${encodeURIComponent(list.key)}`
  const ld = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: list.title, numberOfItems: list.count, url: abs(paths.list(l, list.slug)),
    itemListElement: shown.slice(0, 50).map((n, i) => ({ '@type': 'ListItem', position: i + 1, name: n.name, url: abs(paths.name(l, n.slug)) })),
  }
  const lead = ranking && official && value === 'now' ? t(d.list.yNowLead, { source: official.source, dataYear: official.year, count: nf(list.count) })
    : ranking && official ? t(d.list.yNextLead, { source: RANK_SOURCE[l], prevYear: official.prevYear || '', dataYear: official.year, year: YEAR_NOW + 1 })
      : t(fame ? (isFiction(fame) ? d.list.ficLead : d.list.fameLead) : d.list.intro, { title: list.title, count: nf(list.count), top: listed(names.slice(0, 5).map(n => n.name)) })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd([{ name: 'BabyMatch', path: paths.home(l) }, { name: d.nav.lists, path: paths.lists(l) }, { name: list.title, path: paths.list(l, list.slug) }]))} />
      <section className="page-hero page-hero--list">
        <div className={`container list-hero${picks.length ? '' : ' list-hero--solo'}`}>
          <div className="list-hero-text">
            <Crumbs items={[{ name: 'BabyMatch', href: paths.home(l) }, { name: d.nav.lists, href: paths.lists(l) }, { name: list.title }]} />
            <h1>{list.title}</h1>
            <p className="lead">{lead}</p>
            {ranking && official ? <p className="muted note">{d.list.source}: <a className="link" href={official.url} rel="noopener">{official.source}</a>{official.secondary ? ` · ${d.list.secondary}` : ''}</p> : null}
            {variants.length > 1 ? (
              <nav className="pills pills--seg" aria-label={d.common.gender}>
                {variants.map(({ info, label }) => (
                  <a key={info.key} className="pill" href={paths.list(l, info.slug)} aria-current={info.key === list.key ? 'page' : undefined} aria-label={info.title}>
                    {label} <small className="num">{nf(info.count)}</small>
                  </a>
                ))}
              </nav>
            ) : null}
            <div className="hero-actions">
              <a className="btn btn--primary" href={appHref}>{d.common.swipeThisList}</a>
            </div>
          </div>

          {picks.length ? (
            <div className="tops">
              {byRank ? <h2 className="tops-h">{d.namesHub.popularH2}</h2> : null}
              <ul className={`tops-rail${ranking ? ' tops-rail--podium' : ''}${picks.length === 4 ? ' tops-rail--pairs' : ''}`} aria-label={byRank ? undefined : list.title}>
                {picks.map(n => {
                  const person = who(n)
                  return (
                    <li key={n.id}>
                      <a className={`pick pick--${n.g}`} href={paths.name(l, n.slug)}>
                        <span className="pick-top">
                          {n.rank && !(ranking && value === 'next') ? <span className="pick-rank num">{t(d.list.place, { rank: n.rank })}</span> : null}
                          {ranking && value === 'next' ? move(n) || <span className="move move--up num">▲ {n.rise}</span> : null}
                          {!gendered || n.g === 'u' ? <i className="chip">{gLabel(n.g)}</i> : null}
                        </span>
                        <b>{n.name}</b>
                        {person ? <span className="pick-who">{t(d.list.like, { person: person.name })}</span> : null}
                        <span className="pick-meaning">{n.meaning}</span>
                      </a>
                      <Heart n={n} />
                    </li>
                  )
                })}
              </ul>
              {byRank && official ? <p className="muted note">{t(d.list.nowNote, { source: RANK_SOURCE[l], dataYear: official.year })}</p> : null}
            </div>
          ) : null}
        </div>
      </section>

      <section className="section section--tight section--names" aria-labelledby={az ? 'h-all' : undefined} aria-label={az ? undefined : list.title}>
        {az ? (
          <>
            <div className="container"><h2 id="h-all" className="h-sm">{d.list.azH2}</h2></div>
            <nav className="jump" aria-label={d.namesHub.letterH2}>
              <div className="container jump-in">
                {letters.map(L => <a key={L} href={`#l-${L.toLowerCase()}`}>{L}</a>)}
              </div>
            </nav>
            <div className="container">
              {letters.map(L => (
                <div key={L} className="az-group" id={`l-${L.toLowerCase()}`}>
                  <h3 className="az-letter">{L} <small className="num">{nf(groups.get(L)!.length)}</small></h3>
                  <ul className="rows-names">{groups.get(L)!.map(n => <Row key={n.id} n={n} />)}</ul>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="container">
            <ul className="rows-names rows-names--flat">{rest.map(n => <Row key={n.id} n={n} />)}</ul>
          </div>
        )}
        {names.length > shown.length ? <div className="container"><p className="muted note">{t(d.list.showing, { shown: nf(shown.length), count: nf(names.length) })}</p></div> : null}
      </section>

      {charts.length ? (
        <section className="section section--tight section--figures" aria-labelledby="h-figures">
          <div className="container">
            <h2 id="h-figures" className="h-sm">{d.list.figuresH2}</h2>
            <ul className="charts">
              {charts.map(c => {
                const max = Math.max(...c.rows.map(r => r[1]))
                return (
                  <li key={c.title} className={`chart chart--${c.tone}`}>
                    <h3>{c.title}</h3>
                    <ol>
                      {c.rows.map(([label, count]) => (
                        <li key={label}><span>{label}</span><b className="num">{nf(count)}</b><i style={{ ['--w' as string]: (count / max).toFixed(3) }} /></li>
                      ))}
                    </ol>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="section section--tight section--related" aria-labelledby="h-related">
          <div className="container">
            <h2 id="h-related" className="h-sm">{d.list.relatedH2}</h2>
            <div className="rail rail--sm">
              {related.map(x => (
                <a key={x.key} className={`tile tile--sm ${tileClass(x.key)}`} href={paths.list(l, x.slug)}>
                  <h3>{x.title}</h3>
                  <span className="num">{t(d.common.namesCount, { count: nf(x.count) })}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section section--tight">
        <div className="container">
          <div className="cta cta--shot">
            <div className="cta-shot"><img src={shotSrc(l, 'swipe')} alt={t(d.home.shotAlt, { what: d.common.swipeThisList })} width={780} height={1688} loading="lazy" decoding="async" /></div>
            <div>
              <h2>{t(d.list.ctaH2, { count: nf(list.count) })}</h2>
              <p>{d.list.ctaP}</p>
            </div>
            <a className="btn" href={appHref}>{d.common.swipeThisList}</a>
          </div>
        </div>
      </section>

      {/* What the hearts have saved, and the way into the app to see it. Hidden until there is something on the list. */}
      <div className="saved-bar" hidden suppressHydrationWarning data-like-bar data-free={FREE_LIKES}
        data-one={t(d.app.likes.count, { count: 1 })} data-many={t(d.app.likes.count, { count: '{n}' })} data-limit={t(d.app.premium.likesH, { count: '{n}' })}>
        <p><IconHeart size={18} /><span data-like-text suppressHydrationWarning>{t(d.app.likes.count, { count: 1 })}</span></p>
        <a className="btn btn--small btn--primary" data-like-open suppressHydrationWarning rel="nofollow" href={`${paths.app(l)}?from=list&tab=likes`}>{d.list.heartsOpen}</a>
        <a className="btn btn--small btn--primary" data-like-more hidden suppressHydrationWarning rel="nofollow" href={`${paths.app(l)}?from=list&wall=1`}>{d.list.heartsMore}</a>
      </div>
      <script src="/like.js" defer />
    </>
  )
}
