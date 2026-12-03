#!/usr/bin/env node
// Which pages to ask Google to index today, by hand, in Search Console ("Inspección de URLs" → "Solicitar
// indexación"). Google takes about ten such requests a day, and the site has sixty thousand pages, so the order
// matters: what a person looks for first goes first.
//
//   node scripts/indexing.mjs next [10]            the pages to ask for today, most important first
//   node scripts/indexing.mjs done <url> <result>  what happened: indexed | requested | failed
//   node scripts/indexing.mjs status               how many are indexed, asked for and waiting
//
// The order:
//   1. the newest articles of the blog in Spanish (up to three a day), so each one is asked for the day it appears;
//   2. Spanish: home, hubs and the study, then the names given most to babies since 2020 (INE) and the lists;
//   3. the other languages, taking turns: home, hubs, their articles, then their most given names and their lists.
// Of every ten, about four are Spanish and three from the other languages. Name days come last and the legal pages
// never. A page Google already has is not asked for again; one asked for is left alone for thirty days and asked
// for twice at most: after that it is Google's decision.
//
// What has been done is kept in .indexing/state.json, on this machine only.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const HOST = 'https://babymatch.app'
const LANGS = ['es', 'en', 'fr', 'de', 'it', 'pt']
const DIR = join(ROOT, '.indexing')
const FILE = join(DIR, 'state.json')
const FRESH = 3          // newest Spanish articles a day
const WAIT_DAYS = 30     // before looking again at a page that was asked for
const MAX_REQUESTS = 2

const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' })
const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5)
const load = () => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {})
const save = (state) => { mkdirSync(DIR, { recursive: true }); writeFileSync(FILE, JSON.stringify(state, null, 1) + '\n') }
const json = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'))

async function sitemap(id) {
  const r = await fetch(`${HOST}/sitemap/${id}.xml?t=${Date.now()}`)
  if (!r.ok) throw new Error(`/sitemap/${id}.xml answered ${r.status}`)
  const xml = await r.text()
  return [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)].map(m => ({
    url: m[1], lastmod: (m[0].match(/<lastmod>([^<]+)/) || [])[1] || '', priority: Number((m[0].match(/<priority>([^<]+)/) || [])[1] || 0.5),
  }))
}

/** How much a name is given to babies now, where the country publishes it; the 1–5 popularity of the app otherwise. */
function demand(lang) {
  const app = Object.fromEntries(json('src/data/master.json').map(n => [n.slug, n.p || 0]))
  const file = join('data/stats', `${lang}.json`)
  const names = existsSync(join(ROOT, file)) ? json(file).names : {}
  return (slug) => {
    const s = names[slug]
    const recent = s ? (s.byDecade?.['2020'] ?? Object.entries(s.byYear || {}).filter(([y]) => Number(y) >= 2020).reduce((a, [, n]) => a + n, 0)) : 0
    return recent * 10 + (s?.n || 0) / 1000 + (app[slug] || 0)
  }
}

/** One language, in the order its pages deserve: [newest articles], [everything else]. */
async function queue(lang) {
  const main = await sitemap(lang), top = await sitemap(`${lang}-top`)
  const path = (x) => x.url.slice(HOST.length)
  const isPost = (x) => new RegExp(`^/${lang}/blog/.+`).test(path(x))
  const posts = main.filter(isPost).sort((a, b) => b.lastmod.localeCompare(a.lastmod) || a.url.localeCompare(b.url))
  const rest = main.filter(x => !isPost(x) && x.priority > 0.2)
  const core = rest.filter(x => x.priority >= 0.9 || path(x) === `/${lang}/blog` || path(x).startsWith(`/${lang}/datos/`)).sort((a, b) => b.priority - a.priority)
  const lists = rest.filter(x => x.priority === 0.8 && !core.includes(x))
  const saints = rest.filter(x => x.priority < 0.8)
  const score = demand(lang)
  const names = top.map(x => [score(x.url.split('/').pop()), x]).sort((a, b) => b[0] - a[0] || a[1].url.localeCompare(b[1].url)).map(x => x[1])
  // Two names for every list: there are twice as many names, and they are what is searched most.
  const mixed = []
  for (let i = 0, j = 0; i < names.length || j < lists.length;) { mixed.push(...names.slice(i, i += 2)); if (j < lists.length) mixed.push(lists[j++]) }
  return { posts, rest: [...core, ...mixed, ...saints] }
}

/** Is this page still to be looked at today? */
function pending(state, url, day) {
  const s = state[url]
  if (!s) return true
  if (s.state === 'indexed') return false
  if (s.state === 'requested') return (s.requests || 1) < MAX_REQUESTS && days(s.day, day) >= WAIT_DAYS
  return days(s.day, day) >= 1   // failed: try again another day
}

async function main() {
  const [cmd, a, b] = process.argv.slice(2)
  const state = load(), day = today()
  if (cmd === 'done') {
    if (!a?.startsWith(HOST + '/') || !['indexed', 'requested', 'failed'].includes(b)) throw new Error('use: indexing.mjs done <url> indexed|requested|failed')
    const before = state[a]
    state[a] = { state: b, day, ...(b === 'requested' ? { requests: (before?.requests || 0) + 1 } : before?.requests ? { requests: before.requests } : null) }
    save(state)
    console.log(`${a} → ${b}`)
    return
  }
  if (cmd === 'status') {
    const count = (k) => Object.values(state).filter(s => s.state === k).length
    console.log(`indexed ${count('indexed')} · requested ${count('requested')} · failed ${count('failed')}`)
    return
  }
  if (cmd !== 'next') throw new Error('use: indexing.mjs next [n] | done <url> <result> | status')
  const n = Number(a) || 10
  const queues = Object.fromEntries(await Promise.all(LANGS.map(async l => [l, await queue(l)])))
  const open = (list) => list.filter(x => pending(state, x.url, day)).map(x => x.url)
  const fresh = open(queues.es.posts), spanish = open(queues.es.rest)
  // The other languages take turns, each with its articles ahead of its other pages after the home and the hubs.
  const others = LANGS.slice(1).map(l => { const q = queues[l]; return open([...q.rest.slice(0, 4), ...q.posts, ...q.rest.slice(4)]) })
  const turns = []
  for (let i = 0; others.some(q => i < q.length); i++) for (const q of others) if (i < q.length) turns.push(q[i])
  const out = fresh.slice(0, FRESH)
  const share = Math.ceil((n - out.length) * 4 / 7)
  out.push(...spanish.slice(0, share), ...turns.slice(0, n - out.length - Math.min(share, spanish.length)))
  for (const u of [...fresh, ...spanish, ...turns]) { if (out.length >= n) break; if (!out.includes(u)) out.push(u) }
  console.log(out.slice(0, n).join('\n'))
}
main().catch(e => { console.error(`indexing: ${e.message}`); process.exit(1) })
