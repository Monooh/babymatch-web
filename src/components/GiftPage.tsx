import { paths, type Locale } from '@/i18n/config'
import type { Dict } from '@/i18n/dict'
import { giftWords } from '@/i18n/gift'
import { breadcrumbLd, jsonLd } from '@/lib/seo'
import { t } from '@/lib/t'
import { Faq } from './Faq'
import { GiftBuy, GiftMessage, GiftSign } from './Gift'
import { Phone, type Shot } from './Phone'
import { Torn } from './Torn'

/** Where the "give it to your partner" videos lead: what the gift is, what it costs, how it is given, and the button. */
export function GiftPage({ lang: l, d }: { lang: Locale; d: Dict }) {
  const w = giftWords(l), P = d.app.premium
  const buy = {
    w: { cta: w.cta, busy: w.busy, error: w.error, secure: w.secure, have: w.have, haveCta: w.haveCta },
    p: { once: P.once, each: P.each, badge: P.badge, until: P.until, terms: P.terms },
    lang: l, at: Date.now(), app: paths.app(l), terms: paths.terms(l),
  }
  const card = { cardTo: w.cardTo, cardToWho: w.cardToWho, cardFrom: w.cardFrom, cardPh: w.cardPh, cardWhat: w.cardWhat, cardLine: w.cardLine, nameLabel: w.nameLabel }
  const shots: Shot[] = ['swipe', 'match']
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd([{ name: 'BabyMatch', path: paths.home(l) }, { name: w.nav, path: paths.gift(l) }]))} />
      <section className="gift-hero">
        <div className="container gift-hero-in">
          <div className="gift-text"><h1>{w.h1}</h1><p className="lead">{w.lead}</p></div>
          <div className="gift-stage"><GiftSign w={card} /></div>
          <GiftBuy {...buy} main />
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="h-how">
        <div className="container">
          <h2 id="h-how" className="h-sm">{w.howH}</h2>
          <div className="gift-how">
            <ol className="gift-steps">{w.how.map(([h, p]) => <li key={h}><h3>{h}</h3><p>{p}</p></li>)}</ol>
            <div className="gift-chat"><h3>{w.msgH}</h3><GiftMessage w={{ msg: w.msg, msgAnon: w.msgAnon }} /></div>
          </div>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="h-get">
        <div className="container">
          <h2 id="h-get" className="h-sm">{w.getH}</h2>
          <ul className="gift-get">
            {w.get.map(([h, p], i) => <li key={h}><Phone l={l} shot={shots[i]} alt={t(d.home.shotAlt, { what: h })} clip /><div><h3>{h}</h3><p>{p}</p></div></li>)}
          </ul>
        </div>
      </section>

      <Faq id="h-faq" title={w.faqH} items={w.faq} small />

      <Torn seed={57} className="band band--pear">
        <section className="container gift-close" aria-labelledby="h-close">
          <h2 id="h-close">{w.closeH}</h2>
          <GiftBuy {...buy} />
        </section>
      </Torn>
    </>
  )
}
