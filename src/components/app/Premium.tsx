'use client'
import { useEffect, useState } from 'react'
import { setState, useStore } from '@/lib/store'
import { needsAccount, setReminder, startCheckout, track } from '@/lib/sync'
import { FREE_LIKES, limitsOf, type Wall } from '@/lib/premium'
import { LAUNCH_END, PRICE_CENTS, launchOn, money, priceNow } from '@/lib/price'
import { t } from '@/lib/t'
import { IconCheck, IconMail, IconUsers, IconX } from '../Icons'
import { InvitePanel } from './Panels'
import type { Ctx } from './types'

/**
 * The Premium offer. It comes up when the day's likes (or the superlike) run out, and from the menu. Nobody is left
 * with only "pay or leave": besides paying once, someone out of likes can send the invitation to their partner (as
 * many likes again that day, once) or ask for an email when the likes are back. Swiping left never stops, and
 * neither does seeing matches. Paying needs no account: the payment page asks for the address.
 */
export function PremiumSheet({ ctx, why, onClose, onAccount, onRemind }: { ctx: Ctx; why: Wall; onClose: () => void; onAccount: () => void; onRemind: () => void }) {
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
          ) : (
            <>
              <div className="wall-offer">
                <p>{P.p}</p>
                <ul className="perks">
                  {P.perks.map(x => <li key={x}><IconCheck size={18} />{x}</li>)}
                </ul>
                {launch ? (
                  <div className="wall-price">
                    <p className="wall-price-now"><strong>{money(priceNow(), lang)}</strong> <s>{money(PRICE_CENTS, lang)}</s></p>
                    <p>{t(P.launch, { date: new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }).format(LAUNCH_END - 1000), full: money(PRICE_CENTS, lang) })}</p>
                  </div>
                ) : null}
                <button type="button" className="btn btn--primary" onClick={buy} disabled={state === 'busy'}>{state === 'busy' ? P.busy : t(P.buy, { price: money(priceNow(), lang) })}</button>
                {state === 'error' ? <p role="alert">{P.error}</p> : null}
                <p className="muted">{P.small} <a href={hrefs.terms} target="_blank" rel="noopener">{P.terms}</a></p>
              </div>
              {invite ? (
                <section className="panel panel--sugar wall-free">
                  <div><h3>{P.inviteH}</h3><p>{t(P.inviteP, { count: FREE_LIKES })}</p></div>
                  <button type="button" className="btn" onClick={() => setInviting(true)}><IconUsers size={20} />{P.inviteGo}</button>
                </section>
              ) : null}
              {reminded ? <p role="status" className="wall-note"><IconCheck size={18} />{P.remindOn}</p>
                : s.mail && out ? <button type="button" className="btn" onClick={() => void remind()} disabled={rem === 'busy'}><IconMail size={20} />{P.remind}</button> : null}
              {rem === 'error' ? <p role="alert">{d.matches.linkError}</p> : null}
              <button type="button" className="link wall-later" onClick={onClose}>{out ? P.later : c.close}</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
