#!/usr/bin/env node
// Giving BabyMatch: the gift page, the (made-up) payment, the link, and the partner opening it on another phone.
// Needs the app and the API running locally, like test-app.mjs.
//   node scripts/test-gift.mjs [app url] [lang]      SHOTS=<folder> keeps a picture of each step
import puppeteer from 'puppeteer-core'

const APP = (process.argv[2] || 'http://localhost:3210').replace(/\/$/, '')
const API = (process.env.API || 'http://localhost:8787').replace(/\/$/, '')
const L = process.argv[3] || 'es'
const PAGE = { es: 'regalo', en: 'gift', fr: 'cadeau', de: 'geschenk', it: 'regalo', pt: 'presente' }[L]
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const sleep = ms => new Promise(r => setTimeout(r, ms))
let passed = 0, failed = 0
const ok = (cond, what, extra) => { if (cond) { passed++; console.log('  ✓ ' + what) } else { failed++; console.log('  ✗ ' + what, extra === undefined ? '' : JSON.stringify(extra).slice(0, 300)) } }

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
async function phone() {
  const ctx = await browser.createBrowserContext()
  const page = await ctx.newPage()
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  page.setDefaultTimeout(30000)
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('babymatch:consent', 'no') } catch {} })
  const errors = [], calls = []
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()) })
  page.on('request', r => { if (r.url().includes('/api/') && r.method() === 'POST') calls.push(new URL(r.url()).pathname) })
  return { ctx, page, errors, calls }
}
const state = page => page.evaluate(() => JSON.parse(localStorage.getItem('babymatch:v1') || '{}'))
const text = (page, sel) => page.$eval(sel, e => e.innerText).catch(() => '')
const until = async (fn, ms = 30000) => { const end = Date.now() + ms; for (;;) { const v = await fn().catch(() => null); if (v) return v; if (Date.now() > end) return null; await sleep(200) } }
const shot = async (page, name, fullPage = false) => { if (process.env.SHOTS) { await sleep(500); await page.screenshot({ path: `${process.env.SHOTS}/${L}-${name}.png`, fullPage }) } }
const pay = async page => {
  await page.click('.gift-buy .btn--primary')
  await until(async () => page.url().includes('/app'))
  const uid = await until(async () => (await state(page)).uid)
  await fetch(`${API}/api/_pay?user=${uid}`)
}

const A = await phone()
await A.page.goto(`${APP}/${L}/${PAGE}`, { waitUntil: 'networkidle2' })
const box = await A.page.$eval('.gift-buy .btn--primary', e => e.getBoundingClientRect().bottom)
ok(box <= 812, 'the button is on the first screen of a phone', box)
ok(await A.page.evaluate(() => document.documentElement.scrollWidth <= 375), 'nothing sticks out sideways')
ok(/4[.,]99/.test(await text(A.page, '.gift-buy')), 'the price is on the page')
await shot(A.page, '1-page'); await shot(A.page, '1-full', true)
ok(A.calls.filter(x => x !== '/api/e').length === 0, 'looking at the page creates nobody on the server', A.calls)
await A.page.type('.gift-lines input', 'Bruno')
ok((await text(A.page, '.gift-msg')).includes('Bruno'), 'the message carries the name written on the card')
await pay(A.page)
const sheet = await until(() => A.page.$('.sheet-panel--full .gift-card'))
ok(!!sheet, 'after paying, the gift is there to send')
const link = await until(async () => { const x = await text(A.page, '.linkbox'); return x.includes('#j=') ? x : null })
ok(!!link && /&n=Bruno&g=1$/.test(link), 'the link is made by itself, signed and marked as a gift', link)
const wa = decodeURIComponent(await A.page.$eval('.share-row a', e => e.href).catch(() => ''))
ok(wa.includes('Bruno') && wa.includes(link), 'WhatsApp opens with the gift message and the link', wa)
await shot(A.page, '2-ready')
await A.page.click('.sheet-head--bare .icon-btn'); await sleep(400)
ok((await state(A.page)).plan === 'premium', 'the buyer is Premium')

// ── the partner opens it ──
const B = await phone()
await B.page.goto(link, { waitUntil: 'networkidle2' })
await B.page.waitForSelector('.welcome .gift-card')
ok((await text(B.page, '.welcome h1')).includes('Bruno'), 'the partner sees whose gift it is')
await shot(B.page, '3-open')
await B.page.type('#me', 'Ana')
await B.page.click('.quiz-foot .btn--primary')
const joined = await until(async () => { const s = await state(B.page); return s.partner && s.partner.id ? s : null })
ok(!!joined && joined.plan === 'premium', 'opening it joins the two and the partner is Premium too')

// ── back on the gift page, already Premium ──
await A.page.goto(`${APP}/${L}/${PAGE}`, { waitUntil: 'networkidle2' })
ok(!!(await until(() => A.page.$('.gift-have'))), 'whoever has Premium is not asked to pay again')
await A.page.click('.gift-buy .btn--primary')
ok(!!(await until(() => A.page.$('.sheet-panel--full .gift-card'))), 'and goes to their gift instead')
await shot(A.page, '4-both')

// ── someone who already shared a list and leaves the name blank ──
const C = await phone()
await C.page.goto(`${APP}/${L}/${PAGE}`, { waitUntil: 'networkidle2' })
await pay(C.page)
await until(() => C.page.$('.sheet-panel--full #me'))
await shot(C.page, '5-unsigned')
await C.page.click('.sheet-panel--full .panel .btn--primary')
ok(/#j=[a-z0-9]+&g=1$/.test(await until(async () => { const x = await text(C.page, '.linkbox'); return x.includes('#j=') ? x : null }) || ''), 'unsigned: the link is made on request and has no name')

ok(!A.errors.length && !B.errors.length && !C.errors.length, 'no errors in the pages', [...A.errors, ...B.errors, ...C.errors])
await browser.close()
console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
