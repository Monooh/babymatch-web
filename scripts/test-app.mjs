#!/usr/bin/env node
// The whole couple flow in real browsers: two people on two phones, then a lost phone and a wiped browser.
// Needs the app and the API running locally:  npm run dev -- --port 3210   and   wrangler dev in cloudflare/api.
//   node scripts/test-app.mjs [app url] [lang]
import puppeteer from 'puppeteer-core'

const APP = (process.argv[2] || 'http://localhost:3210').replace(/\/$/, '')
const API = (process.env.API || 'http://localhost:8787').replace(/\/$/, '') // where the test reads the emails the app would have sent
const L = process.argv[3] || 'es'
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const sleep = ms => new Promise(r => setTimeout(r, ms))
let passed = 0, failed = 0
const ok = (cond, what, extra) => { if (cond) { passed++; console.log('  ✓ ' + what) } else { failed++; console.log('  ✗ ' + what, extra === undefined ? '' : JSON.stringify(extra).slice(0, 300)) } }

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
async function phone() {
  const ctx = await browser.createBrowserContext()
  const page = await ctx.newPage()
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  page.setDefaultTimeout(30000)
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('babymatch:consent', 'no') } catch {} })
  const errors = []
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()) })
  return { ctx, page, errors }
}
const state = page => page.evaluate(() => JSON.parse(localStorage.getItem('babymatch:v1') || '{}'))
const text = (page, sel) => page.$eval(sel, e => e.innerText).catch(() => null)
const tab = async (page, i) => { await (await page.$$('.tabs .tab'))[i].click(); await sleep(300) }
const skipQuiz = async page => { await page.waitForSelector('.quiz-foot .btn'); await page.click('.quiz-foot .btn'); await page.waitForSelector('.card--top') }
const like = async (page, n = 1, dismiss = false) => {
  for (let i = 0; i < n; i++) {
    await page.click('.deck-actions .btn--primary'); await sleep(500)
    if (dismiss && await page.$('.overlay')) { await page.click('.overlay .btn--primary'); await sleep(300) } // a match: keep swiping
    if (await page.$('.acct')) { asked++; await page.click('.acct .acct-x'); await sleep(300) }                // the account screen: not now
    if (await page.$('.sheet-head--bare')) { invited++; await page.click('.sheet-head--bare .icon-btn'); await sleep(300) } // "send it to your partner": not now
    await closeWall(page)
  }
}
/** The offer that comes up with the day's last like: "tomorrow". */
const closeWall = async page => { if (await page.$('.pw-close')) { await page.click('.pw-close'); await sleep(300) } }
let asked = 0, invited = 0
const until = async (fn, ms = 30000) => { const end = Date.now() + ms; for (;;) { const v = await fn(); if (v) return v; if (Date.now() > end) return null; await sleep(400) } }
/** The next morning: the likes given so far become yesterday's, so the free plan's five a day start again. */
const newDay = async page => {
  await until(async () => { const s = await state(page); return s.uid && !Object.keys(s.dirty).length ? s : null })
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('babymatch:v1')); for (const id in s.likes) s.likes[id] -= 86400000; if (s.bonusAt) s.bonusAt -= 86400000; localStorage.setItem('babymatch:v1', JSON.stringify(s)) })
  await page.reload({ waitUntil: 'networkidle2' }); await page.waitForSelector('.card--top')
}

// ── Lucía starts on her own ──
const A = await phone()
await A.page.goto(`${APP}/${L}/app`, { waitUntil: 'networkidle2' })
await skipQuiz(A.page)
await like(A.page, 2)
ok(asked === 0, 'two likes: nobody is asked for anything yet')
await like(A.page, 2)
ok(asked === 1, 'the account screen comes up once, at the third like', asked)
await A.page.click('.deck-actions .btn--super'); await sleep(500)          // a superlike
await closeWall(A.page)                                                    // it was the fifth like of the day
await A.page.click('.deck-actions .btn:nth-child(2)'); await sleep(500)    // a no
let a = await until(async () => { const s = await state(A.page); return s.uid && !Object.keys(s.dirty).length ? s : null })
ok(a && Object.keys(a.likes).length === 5 && a.stars.length === 1 && Object.keys(a.nopes).length === 1, 'five likes (one superlike) and one no are saved on the server', a && { uid: a.uid, likes: Object.keys(a.likes).length, dirty: a.dirty })

await tab(A.page, 3)
await A.page.type('#me', 'Lucía')
await A.page.click('.panel .btn--primary')
await A.page.waitForSelector('.linkbox')
const link = await text(A.page, '.linkbox')
ok(/#j=[a-z0-9]{12}&n=Luc/.test(link || ''), 'the invitation is one short link with a code', link)

// Opening her own link does nothing.
await A.page.goto('about:blank'); await A.page.goto(link, { waitUntil: 'networkidle2' }); await sleep(800)
ok(!!(await A.page.$('.tabs')) && !(await state(A.page)).pending, 'opening your own link is ignored')

// ── Dani opens it on his phone ──
const B = await phone()
await B.page.goto(link, { waitUntil: 'networkidle2' })
await B.page.waitForSelector('.welcome h1')
ok(/Lucía/.test(await text(B.page, '.welcome h1')), 'the partner is greeted with her name', await text(B.page, '.welcome h1'))
ok(!/#/.test(B.page.url()), 'the code is taken out of the address bar', B.page.url())
await B.page.type('#me', 'Dani')
await B.page.click('.quiz-foot .btn--primary')
await skipQuiz(B.page)
let b = await until(async () => { const s = await state(B.page); return s.partner && s.partner.id ? s : null })
ok(b && b.partner.name === 'Lucía' && b.partner.likes.length === 5 && b.partner.supers.length === 1, 'he is paired and has her likes and superlike', b && b.partner)

// Her likes come up first: the first like is a match.
await like(B.page, 1)
const overlay = await until(() => B.page.$('.overlay'), 5000)
ok(!!overlay, 'his first like is a match')
const matched = await text(B.page, '.overlay .big')
await B.page.click('.overlay .btn--primary'); await sleep(300)

// ── and it reaches her without anyone sending anything ──
await A.page.bringToFront()
const onA = await until(() => A.page.$('.overlay'), 40000)
ok(!!onA && (await text(A.page, '.overlay .big')) === matched, 'she is told about the match on her own phone', await text(A.page, '.overlay'))
await A.page.click('.overlay .btn:nth-child(2)'); await sleep(400)
ok((await text(A.page, '.rowlist b')) === matched && /Dani/.test(await text(A.page, '.app-h') || ''), 'and it is in her Matches, under his name', await text(A.page, '.app-pad'))

// ── her browser wipes its storage (Safari does after a week): the list comes back from the cookie ──
const before = await state(A.page)
await A.page.evaluate(() => { localStorage.removeItem('babymatch:v1'); localStorage.removeItem('babymatch:k') })
await A.page.reload({ waitUntil: 'networkidle2' })
a = await until(async () => { const s = await state(A.page); return s.uid ? s : null })
ok(a && a.uid === before.uid && Object.keys(a.likes).length === 5 && a.stars.length === 1 && Object.keys(a.nopes).length === 1 && a.partner?.name === 'Dani',
  'after the storage is wiped, the list, the superlike and the partner are back', a && { uid: a.uid, likes: Object.keys(a.likes).length, partner: a.partner?.name })
ok(!(await A.page.$('.welcome')) && !(await A.page.$('.overlay')), 'and she is neither asked the opening questions nor told about old matches again')

// ── a new phone: her personal link ──
await A.page.click('.app-bar .icon-btn'); await sleep(200)
await (await A.page.$$('.menu button'))[2].click()
await A.page.waitForSelector('.sheet-panel .btn--primary'); await A.page.click('.sheet-panel .btn--primary')
await A.page.waitForSelector('.sheet-panel .linkbox')
const keyLink = await text(A.page, '.sheet-panel .linkbox')
const C = await phone()
await C.page.goto(keyLink, { waitUntil: 'networkidle2' })
await C.page.waitForSelector('.quiz-foot .btn--primary'); await C.page.click('.quiz-foot .btn--primary')
let c = await until(async () => { const s = await state(C.page); return s.uid ? s : null })
ok(c && c.uid === before.uid && Object.keys(c.likes).length === 5 && c.partner?.name === 'Dani', 'the personal link opens the same list on another phone', c && { uid: c.uid, likes: Object.keys(c.likes).length })

// ── offline: swipes are kept and sent when the connection returns ──
await B.page.bringToFront()
// (Chrome's own offline switch does not stop keep-alive requests, so the connection is cut at fetch.)
await B.page.evaluate(() => { window.__fetch = window.fetch; window.fetch = () => Promise.reject(new TypeError('offline')) })
const likedBefore = Object.keys((await state(B.page)).likes).length
await like(B.page, 3, true)
await sleep(2500)
b = await state(B.page)
ok(Object.keys(b.dirty).length === 3 && Object.keys(b.likes).length === likedBefore + 3, 'offline swipes are kept on the phone, waiting', { dirty: Object.keys(b.dirty).length })
await B.page.evaluate(() => { window.fetch = window.__fetch; window.dispatchEvent(new Event('online')) })
b = await until(async () => { const s = await state(B.page); return Object.keys(s.dirty).length ? null : s }, 20000)
ok(!!b, 'and are sent once the connection is back')

// ── Dani loses everything and opens the first link again: he gets his list back ──
const D = await phone()
await D.page.goto(link, { waitUntil: 'networkidle2' })
await D.page.waitForSelector('.quiz-foot .btn--primary'); await D.page.click('.quiz-foot .btn--primary')
await until(async () => /uso|use|utilis|benutzt|in uso|em uso/.test(await text(D.page, '.welcome h1') || ''), 10000)
ok(/Dani/.test(await text(D.page, '.welcome') || ''), 'a link already in use asks whether it is him', await text(D.page, '.welcome'))
await D.page.click('.quiz-foot .btn--primary')
let d = await until(async () => { const s = await state(D.page); return s.uid ? s : null })
ok(d && d.uid === b.uid && Object.keys(d.likes).length === Object.keys(b.likes).length, 'and gives him his own list back', d && { uid: d.uid, likes: Object.keys(d.likes).length, was: Object.keys(b.likes).length })

// ── an account: her email and the code sent to it; then the same email on a phone she has never used ──
const codeFor = async to => { const m = (await fetch(API + '/api/_outbox').then(r => r.json())).mail.filter(x => x.to === to).pop(); return m ? (m.subject.match(/\d{6}/) || [''])[0] : '' }
const signIn = async (page, mail) => {
  if (await page.$('.sheet-head .icon-btn')) { await page.click('.sheet-head .icon-btn'); await sleep(300) } // a sheet left open
  await sleep(2500) // coming back to the front, the phone asks the server what is new: a match may be announced first
  if (await page.$('.overlay')) { await page.click('.overlay .btn--primary'); await sleep(300) }
  await page.click('.app-bar .icon-btn'); await sleep(200)
  await (await page.$$('.menu button'))[0].click()
  await page.waitForSelector('.acct-form .input')
  await page.type('.acct-form .input', mail)
  if (await page.$('.overlay')) { await page.click('.overlay .btn--primary'); await sleep(300) } // a match came in meanwhile: it shows on top
  await page.click('.acct-form .btn--primary')
  await page.waitForSelector('.acct-code')
  await page.type('.acct-code', await until(() => codeFor(mail), 10000))
  await page.waitForSelector('.acct-body > .btn--primary'); await sleep(300)
  await page.click('.acct-body > .btn--primary'); await sleep(300)
}
const mail = `lucia${Date.now()}@example.test`
await A.page.bringToFront()
await signIn(A.page, mail)
a = await until(async () => { const s = await state(A.page); return s.email && s.email[1] ? s : null }, 10000)
ok(a && a.email[0] === mail && a.uid === before.uid, 'an email and the code sent to it make the account', a && a.email)
const E = await phone()
await E.page.goto(`${APP}/${L}/app`, { waitUntil: 'networkidle2' })
await skipQuiz(E.page)
await like(E.page, 1)
await signIn(E.page, mail)
let e = await until(async () => { const s = await state(E.page); return s.uid === before.uid && !Object.keys(s.dirty).length ? s : null }, 20000)
ok(e && Object.keys(e.likes).length === Object.keys(a.likes).length + 1 && e.partner?.name === 'Dani' && e.email?.[0] === mail,
  'the same email on a new phone opens the account: her list, her partner, and the name just liked there', e && { likes: Object.keys(e.likes).length, partner: e.partner?.name })

// ── Premium needs no account first: the offer leads straight on to the payment page, which asks for the address ──
const F = await phone()
await F.page.goto(`${APP}/${L}/app`, { waitUntil: 'networkidle2' })
await skipQuiz(F.page)
await like(F.page, 1)
await until(async () => (await state(F.page)).pay, 15000) // the menu offers Premium once the server has said it can take the payment
await F.page.click('.app-bar .icon-btn'); await sleep(200)
await (await F.page.$$('.menu button'))[3].click()
await F.page.waitForSelector('.pw .pw-cta')
ok(/4,99/.test(await text(F.page, '.pw .pw-cta')) && /9,99/.test(await text(F.page, '.pw-plan')) && (await F.page.$$('.pw-table tbody tr')).length === 3 && !(await F.page.$('.pw-free')), 'the offer shows free beside Premium, the launch price and the price after it; with likes left, no other way on is needed', await text(F.page, '.pw-scroll'))
await F.page.click('.pw .pw-cta')
// Locally the payment page is made up: its address is the app's own, with the mark Stripe would come back with.
let f = await until(async () => { const st = await state(F.page); return st.payAt > 0 && /#paid$/.test(F.page.url()) ? st : null }, 20000)
ok(f && !f.email && f.plan === 'free' && !(await F.page.$('.acct-form')), 'asking for Premium without an account goes straight to the payment', f && { email: f.email, payAt: f.payAt })

// ── the day's limit: the offer, and a free way on for someone with nobody joined yet ──
const H = await phone()
await H.page.goto(`${APP}/${L}/app`, { waitUntil: 'networkidle2' })
await skipQuiz(H.page)
await like(H.page, 1)
await until(async () => (await state(H.page)).pay, 15000)
await like(H.page, 3)
let h = await state(H.page)
ok(Object.keys(h.likes).length === 4 && !(await H.page.$('.sheet-panel')), 'four likes go through on the free plan', Object.keys(h.likes).length)
await H.page.click('.deck-actions .btn--primary'); await sleep(600)
h = await state(H.page)
ok(Object.keys(h.likes).length === 5 && /4,99/.test(await text(H.page, '.pw-plan')) && !!(await H.page.$('.pw-free .link')) && (await H.page.evaluate(() => { const c = document.querySelector('.pw-cta').getBoundingClientRect(), sc = document.querySelector('.pw-scroll'); return c.bottom <= innerHeight && c.top > 0 && sc.scrollHeight <= sc.clientHeight + 1 })) && (await H.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) === 0, 'the fifth, the last of the day, brings up the offer by itself: all of it on one screen, the button in sight, the invitation as a free way on', Object.keys(h.likes).length)
await H.page.click('.pw-free .link')
await H.page.waitForSelector('.sheet-panel .panel .btn--primary')
await H.page.click('.sheet-panel .panel .btn--primary')
await H.page.waitForSelector('.sheet-panel .share-row .btn')
await H.page.$$eval('.sheet-panel .share-row .btn', els => els[els.length - 1].click()); await sleep(500) // "copy the link"
h = await state(H.page)
ok(h.bonusAt > 0 && !!h.invite && /5/.test(await text(H.page, '#premium-h')), 'sending the invitation gives five more likes that day', { bonusAt: h.bonusAt, invite: !!h.invite })
await H.page.click('.sheet-panel .btn--primary'); await sleep(300)
await like(H.page, 2)
h = await state(H.page)
ok(Object.keys(h.likes).length === 7 && !(await H.page.$('.sheet-panel')), 'and swiping goes on', Object.keys(h.likes).length)

// ── "I like Julia" on the name's page of the site: the name is on the list before the opening questions ──
if (L === 'es') {
  const J = await phone()
  await J.page.goto(`${APP}/es/app?n=julia&like=1`, { waitUntil: 'networkidle2' })
  await J.page.waitForSelector('.welcome h1')
  const jj = await until(async () => { const st = await state(J.page); return Object.keys(st.likes || {}).length === 1 ? st : null }, 10000)
  ok(!!jj && /Julia/.test(await text(J.page, '.welcome h1')) && !/like=1/.test(J.page.url()), 'arriving from "I like Julia" puts Julia on the list and says so', await text(J.page, '.welcome h1'))
  await skipQuiz(J.page)
  ok((await text(J.page, '.card--top .card-name')) !== 'Julia' && /1/.test(await text(J.page, '.tabs .tab:nth-child(3) .badge')), 'and the first card is another name: Julia is already among the likes', await text(J.page, '.card--top .card-name'))
}

// ── nobody to compare with yet: at the sixth like the app asks, once, to send the invitation ──
const G = await phone()
await G.page.goto(`${APP}/${L}/app`, { waitUntil: 'networkidle2' })
await skipQuiz(G.page)
invited = 0
await like(G.page, 5)
ok(invited === 0, 'five likes: the invitation is not asked for yet', invited)
await newDay(G.page)
await G.page.click('.deck-actions .btn--primary'); await sleep(600)
ok(!!(await G.page.$('.sheet-panel #invite-h')), 'at the sixth like the app asks to send the list to the partner')
await G.page.click('.sheet-panel .panel .btn--primary')
await G.page.waitForSelector('.sheet-panel .share-row a')
const wa = await G.page.$eval('.sheet-panel .share-row a', e => e.href)
ok(/^https:\/\/wa\.me\/\?text=/.test(wa) && decodeURIComponent(wa).includes('#j=') && (await G.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) === 0, 'one tap makes the link, with a WhatsApp button that carries it', wa.slice(0, 80))
await G.page.click('.sheet-head--bare .icon-btn'); await sleep(300)
invited = 0
await like(G.page, 2)
ok(invited === 0, 'and it is asked only once', invited)

// ── delete everything ──
C.page.on('dialog', dlg => dlg.accept())
await C.page.bringToFront(); await sleep(2500)
if (await C.page.$('.overlay')) { await C.page.click('.overlay .btn--primary'); await sleep(300) } // matches made while this phone was away
await C.page.waitForSelector('.app-bar .icon-btn')
await C.page.click('.app-bar .icon-btn'); await sleep(200)
await C.page.click('.menu .danger'); await sleep(2500)
c = await state(C.page)
ok(!c.uid && !Object.keys(c.likes || {}).length, '"erase everything" empties the phone')
await B.page.bringToFront()
await B.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
b = await until(async () => { const s = await state(B.page); return s.partner ? null : s }, 40000)
ok(!!b, 'and her partner is simply unpaired')

const errs = [...A.errors, ...B.errors, ...C.errors, ...D.errors, ...E.errors, ...F.errors, ...G.errors]
ok(errs.length === 0, 'no errors in any browser console', errs.slice(0, 5))
console.log(`${passed} passed, ${failed} failed`)
// Against the live site, the one person this run leaves behind (the partner) can be removed by this id.
console.log('left behind: ' + (d && d.uid))
await browser.close()
process.exit(failed ? 1 : 0)
