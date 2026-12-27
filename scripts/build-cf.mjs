#!/usr/bin/env node
// Packages the static export (out/) for Cloudflare Workers static assets.
//
// A Worker version may hold 20,000 files on the free plan, so each language that ever existed has its own
// assets-only Worker, routed by path prefix, and a small "root" Worker takes everything else:
//
//   babymatch.app/en, /en/*  -> babymatch-en   (dist/cf/en): the site
//   babymatch.app/es, /es/*  -> babymatch-es   (dist/cf/es): only redirects to the same page in English
//   …the same for fr, de, it, pt (published until 27-12-2026)…
//   babymatch.app/*          -> babymatch-root (dist/cf/root): "/" and old-URL redirects,
//                                                              robots.txt, sitemaps, /_next, /data, icons
//
// Requests answered by a static file never run code, so they are free and unlimited.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'out')
const DIST = join(ROOT, 'dist/cf')
const CF = join(ROOT, 'cloudflare')
const LOCALES = ['en'] // LOCALES in src/i18n/config.ts
const RETIRED = ['es', 'fr', 'de', 'it', 'pt'] // the rest of ALL_LOCALES
const DOMAIN = process.env.BM_DOMAIN || 'babymatch.app'
// Routes need the domain to be an active zone on this Cloudflare account. Until then, deploy with BM_ROUTES=0
// and each Worker is reachable on its own workers.dev address.
const ROUTES = process.env.BM_ROUTES !== '0'
const COMPAT = '2026-11-01'
const FILE_LIMIT = 20000

if (!existsSync(OUT)) { console.error('out/ not found: run `next build` first'); process.exit(1) }
rmSync(DIST, { recursive: true, force: true })

// React Server Component payloads (.txt beside each .html) are only fetched by next/link navigation.
// The site uses plain links, so they are dead weight: skip them and halve the upload.
// The IndexNow key (public/<32 hex>.txt) is a .txt that has to be served: scripts/indexnow.mjs.
const isRscPayload = (name) => name.endsWith('.txt') && name !== 'robots.txt' && name !== 'llms.txt' && !/^[0-9a-f]{32}\.txt$/.test(name)
// Name, list and hub pages have no client components: the only scripts they need are /search.js, /consent.js and, on a list,
// /like.js (the hearts). Removing the
// framework runtime and the inlined RSC payload takes each of them from about 38 KB to about 10 KB.
const NEXT_SCRIPT = /<script\b(?![^>]*type="application\/ld\+json")(?![^>]*src="\/(?:search|consent|like)\.js")[^>]*>[\s\S]*?<\/script>/g
const SCRIPT_PRELOAD = /<link\b[^>]*\bas="script"[^>]*>/g
const staticHtml = html => html.replace(NEXT_SCRIPT, '').replace(SCRIPT_PRELOAD, '')
// These keep React: the home (live deck in the hero), the app, the vote page, the owner's panel and the gift
// page, whose button starts the payment (SEGMENTS.gift in src/i18n/config.ts; the deploy checks it still works).
const keepsScripts = rel => /^[a-z]{2}\.html$/.test(rel) || /^[a-z]{2}\/(app|vote|panel)\.html$/.test(rel) || /^en\/gift\.html$/.test(rel) || rel === '404.html'

let stripped = 0
function copy(from, to, rel = '') {
  if (statSync(from).isDirectory()) {
    mkdirSync(to, { recursive: true })
    for (const name of readdirSync(from)) copy(join(from, name), join(to, name), rel ? `${rel}/${name}` : name)
    return
  }
  const name = from.split('/').pop()
  if (isRscPayload(name)) return
  mkdirSync(dirname(to), { recursive: true })
  if (name.endsWith('.html') && !keepsScripts(rel)) { writeFileSync(to, staticHtml(readFileSync(from, 'utf8'))); stripped++ }
  else copyFileSync(from, to)
}
const count = dir => readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(join(dir, e.name)) : 1), 0)

const top = readdirSync(OUT)
const isLocaleEntry = name => LOCALES.some(l => name === l || name === `${l}.html` || name === `${l}.txt`)
const shared = top.filter(name => !isLocaleEntry(name) && !isRscPayload(name) && name !== 'moved.json')

// Old addresses (src/app/moved.json). Cloudflare answers them itself, without running code, and reads up to 2,000
// exact rules and 100 patterns per Worker.
const MOVED = JSON.parse(readFileSync(join(OUT, 'moved.json'), 'utf8'))
function redirects(l) {
  const rules = MOVED[l] || [], patterns = rules.filter(([from]) => from.includes('*')).length
  if (rules.length - patterns > 2000 || patterns > 100) { console.error(`too many redirects for ${l}: ${rules.length}`); process.exit(1) }
  return rules.map(([from, to]) => `${from} ${to} 301`).join('\n') + '\n'
}

function writeConfig(dir, config) {
  writeFileSync(join(dir, 'wrangler.jsonc'), JSON.stringify(config, null, 2) + '\n')
}
function addShared(assets, { everything }) {
  // Language Workers carry the shared files too, so each also works alone on its workers.dev address.
  for (const name of shared) {
    if (!everything && !['_next', 'data', '404.html', 'search.js', 'consent.js', 'shots', 'logo.png', 'icon-192.png', 'icon-512.png', 'favicon.ico'].includes(name)) continue
    copy(join(OUT, name), join(assets, name), name)
  }
  copyFileSync(join(CF, '_headers'), join(assets, '_headers'))
}

// A route is matched against the whole address, query included: with `/en` and `/en/*`, a link that Instagram had
// turned into /en?fbclid=… went to the root Worker and got its 404 (27-12-2026). `/en*` takes them all.
const report = []
for (const l of LOCALES) {
  const dir = join(DIST, l), assets = join(dir, 'assets')
  mkdirSync(assets, { recursive: true })
  copy(join(OUT, `${l}.html`), join(assets, `${l}.html`), `${l}.html`)
  copy(join(OUT, l), join(assets, l), l)
  addShared(assets, { everything: false })
  if (MOVED[l]?.length) writeFileSync(join(assets, '_redirects'), redirects(l))
  writeConfig(dir, {
    name: `babymatch-${l}`,
    compatibility_date: COMPAT,
    assets: { directory: './assets', html_handling: 'auto-trailing-slash', not_found_handling: '404-page' },
    workers_dev: true,
    ...(ROUTES ? { routes: [{ pattern: `${DOMAIN}/${l}*`, zone_name: DOMAIN }] } : {}),
  })
  report.push([`babymatch-${l}`, count(assets)])
}
for (const l of RETIRED) {
  const dir = join(DIST, l), assets = join(dir, 'assets')
  mkdirSync(assets, { recursive: true })
  if (!MOVED[l]?.some(([from]) => from.endsWith('/*')) || MOVED[l].some(([from]) => from === `/${l}/*`)) { console.error(`moved.json must have the patterns of ${l} and no general /${l}/*: it would win over the others`); process.exit(1) }
  writeFileSync(join(assets, '_redirects'), redirects(l))
  copy(join(OUT, '404.html'), join(assets, '404.html'), '404.html')
  writeConfig(dir, {
    name: `babymatch-${l}`,
    compatibility_date: COMPAT,
    assets: { directory: './assets', not_found_handling: '404-page' },
    workers_dev: true,
    ...(ROUTES ? { routes: [{ pattern: `${DOMAIN}/${l}*`, zone_name: DOMAIN }] } : {}),
  })
  report.push([`babymatch-${l}`, count(assets)])
}

{
  const dir = join(DIST, 'root'), assets = join(dir, 'assets')
  mkdirSync(assets, { recursive: true })
  addShared(assets, { everything: true })
  copyFileSync(join(CF, '_redirects'), join(assets, '_redirects'))
  // Next writes the sitemaps of each language (/sitemap/en.xml, en-top.xml and, until March 2027, en-names.xml:
  // src/i18n/config.ts) and no
  // index. Crawlers that are not told where to look try /sitemap.xml first, so it lists them all, each with the
  // newest date it declares.
  const written = f => existsSync(join(OUT, 'sitemap', f))
  const maps = LOCALES.flatMap(l => ['', '-top', '-names'].map(part => `${l}${part}.xml`)).filter(f => written(f) || !f.includes('-names'))
  const missing = maps.filter(f => !written(f))
  if (missing.length) { console.error(`sitemaps missing from out/sitemap: ${missing.join(', ')}`); process.exit(1) }
  const newest = f => (readFileSync(join(OUT, 'sitemap', f), 'utf8').match(/<lastmod>[^<]+/g) || []).map(m => m.slice(9)).sort().at(-1)
  writeFileSync(join(assets, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${maps.map(f => `  <sitemap><loc>https://${DOMAIN}/sitemap/${f}</loc><lastmod>${newest(f)}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`)
  copyFileSync(join(CF, 'root-worker.js'), join(dir, 'worker.js'))
  writeConfig(dir, {
    name: 'babymatch-root',
    main: './worker.js',
    compatibility_date: COMPAT,
    // No not_found_handling here: it would make Cloudflare serve 404.html to browser navigations without running
    // the script, so "/" and www would never redirect. The script serves the 404 page itself.
    assets: { directory: './assets', binding: 'ASSETS', html_handling: 'auto-trailing-slash' },
    workers_dev: true,
    ...(ROUTES ? { routes: [{ pattern: `${DOMAIN}/*`, zone_name: DOMAIN }, { pattern: `www.${DOMAIN}/*`, zone_name: DOMAIN }] } : {}),
  })
  report.push(['babymatch-root', count(assets)])
}

let ok = true
for (const [name, files] of report) {
  const over = files > FILE_LIMIT
  if (over) ok = false
  console.log(`${name.padEnd(16)} ${String(files).padStart(6)} files${over ? `  ← over the ${FILE_LIMIT} free-plan limit` : ''}`)
}
const size = dir => readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(join(dir, e.name)) : statSync(join(dir, e.name)).size), 0)
console.log(`${stripped} pages shipped as plain HTML · total ${(size(DIST) / 1e6).toFixed(0)} MB in dist/cf · routes ${ROUTES ? `on ${DOMAIN}` : 'off (workers.dev only)'}`)
if (!ok) process.exit(1)
