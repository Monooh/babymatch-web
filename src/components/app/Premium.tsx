'use client'
import { useEffect, useState } from 'react'
import { setState, useStore } from '@/lib/store'
import { needsAccount, setReminder, startCheckout, track } from '@/lib/sync'
import { FREE_LIKES, FREE_SUPERS, limitsOf, type Wall } from '@/lib/premium'
import { LAUNCH_END, PRICE_CENTS, launchOn, money, priceNow } from '@/lib/price'
import { t } from '@/lib/t'
import { IconCheck, IconStar, IconX } from '../Icons'
import { InvitePanel } from './Panels'
import type { Ctx } from './types'

/**
 * The Premium offer. It comes up when the day's likes (or the superlike) run out, and from the menu. Nobody is left
 * with only "pay or leave": besides paying once, someone out of likes can send the invitation to their partner (as
 * many likes again that day, once) or ask for an email when the likes are back. Swiping left never stops, and
 * neither does seeing matches. Paying needs no account: the payment page asks for the address.
 *
 * The offer itself takes the whole screen and is built the way the offers that sell best are (11-12-2026: of some two
 * hundred people who saw the old sheet, one pressed the button): why it came up, what going on is worth, free beside
 * Premium in three rows, one price with what it stands against and until when, and one button that never scrolls
 * away. The ways to go on without paying stay, below the button and smaller. Every figure on it is true: the names
 * this person still has to see (`left`), the launch price and its last day.
 */
export function PremiumSheet({ ctx, why, left = 0, onClose, onAccount, onRemind }: { ctx: Ctx; why: Wall; left?: number; onClose: () => void; onAccount: () => void; onRemind: () => void }) {
  const { d, c, hrefs, lang } = ctx
  const P = d.premium
  const s = useStore()
  const [state, setSt] = useState<'idle' | 'busy' | 'error'>('idle')
  const [inviting, setInviting] = useState(false)
  const [got, setGot] = useState(false) // the invitation was sent from here: more likes today
  const [rem, setRem] = useState<'idle' | 'busy' | 'error'>('idle')
  const premium = s.plan === 'premium'
  const out = !limitsOf(s).canLike
  // The invitation as a way on: for someone out of likes with nobody joined yet, and only the first time.
  const invite = !premium && why !== 'supers' && !s.partner && (got || (out && !s.bonusAt))
  const reminded = s.remind > Date.now()
  useEffect(() => { if (!premium) track('premium_seen') }, [premium])
  const buy = async () => {
    track('premium_start')
    setSt('busy')
    const url = await startCheckout()
    if (url === 'account') onAccount(); else if (url) window.location.assign(url); else setSt('error')
  }
  const shared = () => {
    if (got) return
    setState({ bonusAt: Date.now() }, { remote: true })
    track('wall_invite')
    setGot(true)
  }
  const remind = async () => {
    if (needsAccount(s)) { onRemind(); return }
    setRem('busy')
    const r = await setReminder()
    if (r === 'ok') track('remind_on')
    if (r === 'account') onRemind(); else setRem(r === 'ok' ? 'idle' : 'error')
  }
  const launch = launchOn()
  // After the invitation's extra likes the day's count is twice the plan's.
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const quota = FREE_LIKES * (s.bonusAt >= today.getTime() ? 2 : 1)
  const price = money(priceNow(), lang)
  if (!premium && !got && !inviting) {
    const nf = new Intl.NumberFormat(lang)
    const days = Math.ceil((LAUNCH_END - Date.now()) / 86400_000)
    const rows: [string, string, string][] = [[P.rowLikes, String(FREE_LIKES), P.noLimit], [P.rowSupers, String(FREE_SUPERS), P.noLimit], [P.rowBoth, '', 'yes']]
    return (
      <div className="sheet-back">
        <div className="pw" role="dialog" aria-modal="true" aria-labelledby="premium-h">
          <button type="button" className="icon-btn pw-close" onClick={onClose} aria-label={c.close}><IconX /></button>
          <div className="pw-scroll">
            <div className="pw-hero">
              <img src="/logo.png" alt="" width={56} height={56} />
              <span className="pw-tag"><IconStar size={14} />{P.tag}</span>
            </div>
            {why !== 'open' ? <p className="pw-why">{why === 'likes' ? t(P.likesH, { count: quota }) : P.supersH}</p> : null}
            <h2 id="premium-h">{why === 'open' ? P.openGoH : P.goH}</h2>
            {left > 0 ? <p className="pw-left">{t(P.leftToSee, { count: left }).replace(String(left), nf.format(left))}</p> : null}
            <table className="pw-table">
              <thead><tr><td /><th scope="col">{P.colFree}</th><th scope="col" className="pw-col">{P.tag}</th></tr></thead>
              <tbody>
                {rows.map(([label, free, paid]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{free || <span aria-hidden="true">–</span>}</td>
                    <td className="pw-col">{paid === 'yes' ? <span className="pw-yes" role="img" aria-label={P.tag}><IconCheck size={18} /></span> : paid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pw-foot">
            <div className="pw-plan">
              {launch ? <span className="pw-badge">{t(P.badge, { pct: Math.round((1 - priceNow() / PRICE_CENTS) * 100) })}</span> : null}
              <div className="pw-plan-row">
                <p><b>{P.once}</b><small>{P.each}</small></p>
                <p className="pw-price"><strong>{price}</strong>{launch ? <s>{money(PRICE_CENTS, lang)}</s> : null}</p>
              </div>
              {launch ? (
                <p className="pw-until">
                  {t(P.until, { date: new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }).format(LAUNCH_END - 1000) })}
                  {' · '}{days > 1 ? t(P.daysLeft, { n: days }) : P.lastDay}
                </p>
              ) : null}
            </div>
            <button type="button" className="btn btn--primary pw-cta" onClick={buy} disabled={state === 'busy'}>{state === 'busy' ? P.busy : t(P.cta, { price })}</button>
            {state === 'error' ? <p role="alert">{P.error}</p> : null}
            <p className="pw-fine">{P.small} <a href={hrefs.terms} target="_blank" rel="noopener">{P.terms}</a></p>
            {invite || reminded || (s.mail && out) ? (
              <div className="pw-free">
                {invite ? <button type="button" className="link" onClick={() => setInviting(true)}>{t(P.inviteShort, { count: FREE_LIKES })}</button> : null}
                {reminded ? <span role="status"><IconCheck size={16} />{P.remindOn}</span>
                  : s.mail && out ? <button type="button" className="link" onClick={() => void remind()} disabled={rem === 'busy'}>{P.remindShort}</button> : null}
              </div>
            ) : null}
            {rem === 'error' ? <p role="alert">{d.matches.linkError}</p> : null}
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="sheet-back" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="sheet-panel" role="dialog" aria-modal="true" aria-labelledby="premium-h">
        <div className="sheet-head">
          <h2 id="premium-h">{premium ? P.onH : got ? t(P.bonusH, { count: FREE_LIKES }) : why === 'likes' ? t(P.likesH, { count: quota }) : why === 'supers' ? P.supersH : P.openH}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={c.close}><IconX /></button>
        </div>
        <div className="sheet-scroll">
          {premium ? <p>{P.onP}</p> : got ? (
            <>
              <p>{P.bonusP}</p>
              <button type="button" className="btn btn--primary" autoFocus onClick={onClose}>{d.matches.keepSwiping}</button>
            </>
          ) : inviting ? (
            <>
              <InvitePanel ctx={ctx} title={P.inviteH} text={t(P.inviteP, { count: FREE_LIKES })} onShared={shared} />
              <button type="button" className="btn" onClick={() => setInviting(false)}>{c.back}</button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
