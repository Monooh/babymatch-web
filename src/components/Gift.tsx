'use client'
import { useEffect, useState } from 'react'
import { getState, setState, useStore } from '@/lib/store'
import { startCheckout, startShop, track } from '@/lib/sync'
import { PRICE_CENTS, LAUNCH_END, launchOn, money, priceNow } from '@/lib/price'
import { t } from '@/lib/t'
import type { GiftApp, GiftWords } from '@/i18n/gift'

type CardWords = Pick<GiftApp, 'cardTo' | 'cardToWho' | 'cardFrom' | 'cardPh' | 'cardWhat' | 'cardLine' | 'nameLabel'>

/** The gift as an object: a ribboned card. With `onSign` the "from" line is where the buyer writes their name. */
export function GiftCard({ w, from, onSign }: { w: CardWords; from?: string; onSign?: (name: string) => void }) {
  return (
    <div className="gift-card">
      <i className="gift-ribbon" aria-hidden="true" />
      <svg className="gift-bow" viewBox="0 0 88 60" width="88" height="60" aria-hidden="true">
        <path d="M42 30 30 58l9-4 5 5 2-27Zm4 0 12 28-9-4-5 5-2-27Z" fill="var(--color-coral-ink)" />
        <path d="M44 28C34 8 10 2 5 12s12 24 39 18Zm0 0C54 8 78 2 83 12S71 36 44 30Z" fill="var(--color-accent-3)" />
        <rect x="36" y="20" width="16" height="17" rx="6" fill="var(--color-coral-ink)" />
      </svg>
      <p className="gift-what"><b>{w.cardWhat}</b><span>{w.cardLine}</span></p>
      <div className="gift-lines">
        <p><small>{w.cardTo}</small><span>{w.cardToWho}</span></p>
        {onSign ? (
          <label><small>{w.cardFrom}</small>
            <input name="given-name" autoComplete="given-name" maxLength={30} aria-label={w.nameLabel} placeholder={w.cardPh} value={from || ''} onChange={e => onSign(e.target.value)} />
          </label>
        ) : from ? <p><small>{w.cardFrom}</small><span>{from}</span></p> : null}
      </div>
    </div>
  )
}

type BuyWords = Pick<GiftWords, 'cta' | 'busy' | 'error' | 'secure' | 'have' | 'haveCta'>
type PriceWords = { once: string; each: string; badge: string; until: string; terms: string }
/**
 * Price and button. The page is built once a day, so the price is worked out again here: the launch price must not
 * outlive its last day on a page built the day before. `at` is the moment of the build, for the first paint.
 */
export function GiftBuy({ w, p, lang, at, app, terms, main }: { w: BuyWords; p: PriceWords; lang: string; at: number; app: string; terms: string; main?: boolean }) {
  const s = useStore()
  const [now, setNow] = useState(at)
  const [state, setSt] = useState<'idle' | 'busy' | 'error'>('idle')
  useEffect(() => {
    setNow(Date.now())
    // Back from the payment page with the browser's own button: the page comes back as it was left, waiting.
    const back = (e: PageTransitionEvent) => { if (e.persisted) setSt('idle') }
    window.addEventListener('pageshow', back)
    if (!main) return () => window.removeEventListener('pageshow', back)
    const stop = startShop(lang)
    track('gift_seen')
    return () => { window.removeEventListener('pageshow', back); stop() }
  }, [lang, main])
  const buy = async () => {
    track('gift_start')
    setSt('busy')
    const url = await startCheckout(true)
    if (url && url !== 'account') window.location.assign(url)
    else setSt(getState().plan === 'premium' ? 'idle' : 'error')
  }
  if (s.plan === 'premium') {
    return (
      <div className="gift-buy">
        <p className="gift-have">{w.have}</p>
        <button type="button" className="btn btn--primary btn--wide" onClick={() => { setState({ gift: true }, { remote: true }); window.location.assign(`${app}?gift=1`) }}>{w.haveCta}</button>
      </div>
    )
  }
  const launch = launchOn(now), price = money(priceNow(now), lang)
  return (
    <div className="gift-buy">
      <div className="pw-plan">
        {launch ? <span className="pw-badge">{t(p.badge, { pct: Math.round((1 - priceNow(now) / PRICE_CENTS) * 100) })}</span> : null}
        <div className="pw-plan-row">
          <p><b>{p.once}</b><small>{p.each}</small></p>
          <p className="pw-price"><strong>{price}</strong>{launch ? <s>{money(PRICE_CENTS, lang)}</s> : null}</p>
        </div>
        {launch ? <p className="pw-until">{t(p.until, { date: new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }).format(LAUNCH_END - 1000) })}</p> : null}
      </div>
      <button type="button" className="btn btn--primary btn--wide" onClick={() => void buy()} disabled={state === 'busy'}>{state === 'busy' ? w.busy : t(w.cta, { price })}</button>
      {state === 'error' ? <p role="alert">{w.error}</p> : null}
      <p className="pw-fine">{w.secure} <a href={terms}>{p.terms}</a></p>
    </div>
  )
}

/** The card on the gift page, signed by the buyer: the name is the one their link will carry. */
export function GiftSign({ w }: { w: CardWords }) {
  const s = useStore()
  return <GiftCard w={w} from={s.me} onSign={me => setState({ me })} />
}

/** The message as the partner will read it, with the name written on the card. */
export function GiftMessage({ w }: { w: Pick<GiftWords, 'msg' | 'msgAnon'> }) {
  const me = useStore().me.trim()
  return <p className="gift-msg">{me ? t(w.msg, { name: me }) : w.msgAnon} <span>babymatch.app</span></p>
}
