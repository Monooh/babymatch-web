// The few emails BabyMatch sends, only to people who typed their address in the app:
//   confirm  "is this address yours?" (the link also opens the list on the device that taps it)
//   login    "open my list here" (asked for from a device that lost it)
//   code     the six-digit code that opens an account (new or not), with a link that does the same in one tap
//   joined   "your partner opened your invitation"
//   matches  "you two have new names in common" (at most one a day, and only while the person is away)
//   likes    "your partner has liked a handful of names since you were last here" (instead of `matches`, never on top)
//   remind   "your likes are back", once, to someone who asked for it at the day's limit
//
// Sending needs a provider, and none is required to run the rest: with neither binding below the app hides
// everything about email. Cloudflare Email Sending (binding EMAIL, Workers Paid) or Resend (secret RESEND_API_KEY).

const FROM = { email: 'hello@babymatch.app', name: 'BabyMatch' }

export const mailOn = env => !!(env.EMAIL || env.RESEND_API_KEY || env.DEV_ORIGIN)
export const cleanEmail = v => {
  if (typeof v !== 'string') return null
  const e = v.trim().toLowerCase()
  return e.length <= 120 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/.test(e) ? e : null
}

// Written the way a person would say it. Every email to the people who use the app is in American English since
// 27-12-2026, whatever language they once chose; only the owner's way into the panel is in Spanish.
// Each kind: [subject (also the headline), what it is about, small print]. cta: the button, per kind.
const T = {
  hi: n => (n ? `Hi ${n},` : 'Hi there,'),
  confirm: ['Confirm your email to save your list', 'Tap the button to confirm your email and keep your baby name list safe.', 'The link works for two days. If you didn’t ask for this, just ignore it.'],
  login: ['Your BabyMatch list', 'Tap the button on the phone where you want your list.', 'The link works for two days and opens your list, so don’t forward it.'],
  joined: p => [`${p} joined you on BabyMatch`, `${p} opened your invite. From now on, you’ll both see the names you both like.`, ''],
  matches: (p, n) => [n === 1 ? 'You two have a new match' : `You two have ${n} new matches`, n === 1 ? `You and ${p} like the same baby name.` : `You and ${p} both like ${n} more baby names.`, ''],
  likes: (p, n) => [`${p} liked ${n} new names`, `Since you were last here, ${p} has liked ${n} more names. Open the app and swipe: they come up early, and the ones you both like show up under Matches.`, ''],
  remind: n => [`Your ${n} likes are back`, `You asked us to let you know: you have ${n} new likes today to keep going with your list.`, 'We only send this reminder once.'],
  code: c => [`${c} is your BabyMatch code`, 'Type this code in BabyMatch to get into your account.', 'The code works for 20 minutes. If you didn’t ask for this, just ignore it.'],
  panel: ['Tu enlace para el panel de BabyMatch', 'Toca el botón en el dispositivo donde quieras ver las cifras de uso.', 'El enlace sirve veinte minutos y una sola vez. Si no lo has pedido tú, no hagas nada.'],
  cta: { likes: 'Keep swiping', remind: 'Keep going', code: 'Sign in without the code', confirm: 'Confirm my email', login: 'Open my list', joined: 'See our names', matches: 'See the names', panel: 'Abrir el panel' },
  partner: 'Your partner', alt: 'If the button doesn’t work, copy this link into your browser:',
  why: 'You get these emails because you saved your list with this address.', off: 'Unsubscribe',
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// The look of the site, in what email programs understand: the warm paper, the ink, the yellow button with its
// darker lower edge. Colours are the hex of the tokens in src/styles/tokens.css. Chillax (the site's typeface) loads
// where the mail program allows web fonts (Apple Mail does); elsewhere the rounded system face stands in.
const C = { paper: '#f7f5ec', card: '#fcfbf6', rule: '#d7d4c9', edge: '#d2c6aa', ink: '#12161c', ink2: '#272c32', muted: '#565b63', accent: '#f7d21a', accentDeep: '#c9a000' }
const FONT = "Chillax,ui-rounded,'SF Pro Rounded',-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const SITE = 'https://babymatch.app'

/** kind: confirm | login | code | joined | matches | likes | remind | panel (the owner's way into the usage panel, Spanish only). `off` is the "stop writing to me" link, left out of the first two. */
export function compose(kind, { name = '', partner = '', count = 0, code = '', link, off = '' }) {
  const who = partner || T.partner
  const [subject, line, after] = kind === 'joined' ? T.joined(who) : kind === 'matches' ? T.matches(who, count) : kind === 'likes' ? T.likes(who, count)
    : kind === 'remind' ? T.remind(count) : kind === 'code' ? T.code(code) : T[kind]
  const cta = T.cta[kind]
  const text = [T.hi(name), '', line, ...(code ? ['', code] : []), '', `${cta}: ${link}`, ...(after ? ['', after] : []), ...(off ? ['', T.why, `${T.off}: ${off}`] : []), '', 'BabyMatch · babymatch.app'].join('\n')
  const p = (cls, color, size, content, extra = '') => `<p class="${cls}" style="margin:0 0 14px;font:500 ${size}px/1.5 ${FONT};color:${color};${extra}">${content}</p>`
  const html = `<!doctype html>
<html lang="${kind === 'panel' ? 'es' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(subject)}</title>
<style>
@import url('https://api.fontshare.com/v2/css?f[]=chillax@500,600&display=swap');
@media (max-width:520px){.pad{padding:30px 22px 26px!important}.h1{font-size:26px!important}}
@media (prefers-color-scheme:dark){.bg{background:#12161c!important}.card{background:#1c2128!important;border-color:#333a43!important}.ink{color:#f7f5ec!important}.ink2{color:#dedbd0!important}.muted,.muted a{color:#a4a8ae!important}}
</style>
</head>
<body class="bg" style="margin:0;padding:0;background:${C.paper};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(line)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg" style="background:${C.paper}">
<tr><td align="center" style="padding:28px 14px 36px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px">
<tr><td style="padding:0 6px 18px">
<a href="${SITE}" style="text-decoration:none"><img src="${SITE}/icon-192.png" width="40" height="40" alt="" style="display:inline-block;vertical-align:middle;border:0;border-radius:11px"><span class="ink" style="display:inline-block;vertical-align:middle;padding-left:10px;font:600 20px/1 ${FONT};color:${C.ink};letter-spacing:-0.01em">BabyMatch</span></a>
</td></tr>
<tr><td class="card pad" style="background:${C.card};border:1px solid ${C.rule};border-bottom:5px solid ${C.edge};border-radius:24px;padding:36px 32px 30px">
<h1 class="ink h1" style="margin:0 0 16px;font:600 30px/1.1 ${FONT};letter-spacing:-0.015em;color:${C.ink}">${esc(subject)}</h1>
${p('ink2', C.ink2, 17, esc(T.hi(name)), 'margin-bottom:6px;')}
${p('ink2', C.ink2, 17, esc(line), 'margin-bottom:26px;')}
${code ? `<p class="ink" style="margin:0 0 26px;font:600 40px/1 ${FONT};letter-spacing:0.18em;color:${C.ink}">${esc(code)}</p>` : ''}
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-radius:16px;background:${C.accent}">
<a href="${esc(link)}" style="display:inline-block;padding:17px 28px 15px;border-radius:16px;background:${C.accent};border-bottom:5px solid ${C.accentDeep};font:600 17px/1.1 ${FONT};color:${C.ink};text-decoration:none">${esc(cta)}</a>
</td></tr></table>
${after ? p('muted', C.muted, 14, esc(after), 'margin:24px 0 0;') : ''}
${p('muted', C.muted, 13, `${esc(T.alt)}<br><a href="${esc(link)}" style="color:${C.muted};word-break:break-all">${esc(link)}</a>`, 'margin:20px 0 0;')}
</td></tr>
<tr><td class="muted" style="padding:20px 8px 0;font:500 13px/1.6 ${FONT};color:${C.muted}">
${off ? `${esc(T.why)} <a href="${esc(off)}" style="color:${C.muted};text-decoration:underline">${esc(T.off)}</a>.<br>` : ''}BabyMatch · <a href="${SITE}" style="color:${C.muted};text-decoration:underline">babymatch.app</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`
  return { subject, text, html }
}

/** Sends one email. Never throws: an email that fails must not break the request that caused it. */
export async function send(env, to, mail) {
  try {
    if (env.EMAIL) {
      await env.EMAIL.send({ to, from: FROM, subject: mail.subject, text: mail.text, html: mail.html })
      return true
    }
    if (env.RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: `${FROM.name} <${FROM.email}>`, to: [to], subject: mail.subject, text: mail.text, html: mail.html }),
      })
      if (!res.ok) console.error('mail', res.status, (await res.text()).slice(0, 200))
      return res.ok
    }
    if (env.DEV_ORIGIN) {
      // Local development: nothing leaves the machine; the tests read what would have been sent.
      const box = (globalThis.__outbox ||= [])
      box.push({ to, subject: mail.subject, text: mail.text })
      if (box.length > 50) box.shift()
      return true
    }
  } catch (e) {
    console.error('mail', e && e.message ? e.message : e)
  }
  return false
}
