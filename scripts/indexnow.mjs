#!/usr/bin/env node
// Tells the search engines that take IndexNow (Bing, Yandex, Seznam, Naver; Google does not) which pages are new or
// have changed, the moment a deploy is live. Bing matters twice: ChatGPT and Copilot search through it.
//
//   node scripts/indexnow.mjs snapshot   before the deploy: keep what the live sitemaps say now
//   node scripts/indexnow.mjs submit     after the deploy: send what is new or carries another date
//   node scripts/indexnow.mjs submit --all   send every page (a first time, or after a long silence)
//
// What changed is read from the sitemaps themselves, live before and after: a page is sent when it was not there or
// its <lastmod> is another one. That is why <lastmod> has to be the day the content changed (scripts/updated.mjs).
// The key is public by design: it is the name and the content of public/<key>.txt, which the engines fetch to check
// that whoever sends the list runs the site. A failure here never stops a deploy.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const HOST = process.env.BM_DOMAIN || 'babymatch.app'
const KEY = (readdirSync(join(ROOT, 'public')).find(f => /^[0-9a-f]{32}\.txt$/.test(f)) || '').replace('.txt', '')
const BEFORE = join(tmpdir(), 'babymatch-sitemaps-before.json')
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const BATCH = 10000
const sleep = ms => new Promise(r => setTimeout(r, ms))

const get = async (url) => {
  const r = await fetch(url, { headers: { 'cache-control': 'no-cache' } })
  if (!r.ok) throw new Error(`${url} answered ${r.status}`)
  return r.text()
}
/** Every page the live sitemaps list, with the date each declares. */
async function live() {
  const index = await get(`https://${HOST}/sitemap.xml?t=${Date.now()}`)
  const maps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  const pages = {}
  for (const map of maps) {
    const xml = await get(`${map}?t=${Date.now()}`)
    for (const m of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)) pages[m[1]] = (m[0].match(/<lastmod>([^<]+)/) || [])[1] || ''
  }
  return pages
}

async function main() {
  const [cmd, flag] = process.argv.slice(2)
  if (cmd === 'snapshot') {
    const pages = await live()
    writeFileSync(BEFORE, JSON.stringify(pages))
    console.log(`indexnow: ${Object.keys(pages).length} pages live before the deploy`)
    return
  }
  if (cmd !== 'submit') throw new Error('use: indexnow.mjs snapshot | submit [--all]')
  if (!KEY) throw new Error('no key file in public/ (32 hex characters + .txt)')
  // A file deployed seconds ago can still answer 404 from the edge: give it two minutes.
  let key = ''
  for (let i = 0; i < 8 && key !== KEY; i++) {
    if (i) await sleep(15000)
    key = await get(`https://${HOST}/${KEY}.txt?t=${Date.now()}`).then(t => t.trim(), () => '')
  }
  if (key !== KEY) throw new Error(`https://${HOST}/${KEY}.txt does not answer with the key: nothing sent`)
  const now = await live()
  const all = flag === '--all'
  if (!all && !existsSync(BEFORE)) throw new Error('no snapshot from before the deploy: nothing sent (use --all to send every page)')
  const before = all ? {} : JSON.parse(readFileSync(BEFORE, 'utf8'))
  const changed = Object.keys(now).filter(u => before[u] !== now[u])
  console.log(`indexnow: ${Object.keys(now).length} pages live, ${changed.length} new or changed`)
  for (let i = 0; i < changed.length; i += BATCH) {
    const urlList = changed.slice(i, i + BATCH)
    const send = () => fetch(ENDPOINT, {
      method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
    })
    // 403 is "the key is not checked yet": it happens the first time a key is used and clears within a minute.
    let r = await send()
    for (let again = 0; again < 3 && r.status === 403; again++) { await sleep(45000); r = await send() }
    console.log(`indexnow: sent ${urlList.length} (${i + 1}–${i + urlList.length}) → ${r.status}`)
    if (r.status !== 200 && r.status !== 202) throw new Error(`the endpoint answered ${r.status}: ${(await r.text()).slice(0, 200)}`)
  }
}
main().catch(e => { console.log(`indexnow: ${e.message}`) })
