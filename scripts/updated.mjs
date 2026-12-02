#!/usr/bin/env node
// The day each part of the site last changed, for <lastmod> in the sitemaps (src/app/sitemap.ts).
//
// The site is rebuilt every morning, so "the day it was built" would tell a search engine that sixty thousand pages
// change daily, and it would stop believing the date. What counts is the day the content changed: the last commit
// that touched the data or the texts behind each kind of page.
//
// Writes src/lib/updated.json, which is kept in the repository. Without the full git history (a shallow clone, or no
// git at all) nothing is written and the committed file stands.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const FILE = join(ROOT, 'src/lib/updated.json')
const SAINTS = ['data/saints.json', 'data/saints-fixes.json', 'src/lib/saints.ts']
const PARTS = {
  // Every page of a name: its record, its figures and what is known about who bears it.
  names: ['data', 'src/data', ...SAINTS.slice(0, 2).map(p => `:(exclude)${p}`)],
  // The name days.
  saints: SAINTS,
  // Home, hubs and lists: the texts of the site and the definitions of the lists. Not the rest of src/i18n, which
  // is code: a change there does not change what a page says.
  site: ['src/i18n/dict', 'src/lib/lists.ts'],
}

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
const before = readFileSync(FILE, 'utf8')
try {
  if (git('rev-parse', '--is-shallow-repository') !== 'false') throw new Error('shallow clone')
  const out = {}
  for (const [part, paths] of Object.entries(PARTS)) {
    const day = git('log', '-1', '--format=%cs', '--', ...paths)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error(`no commit found for ${part}`)
    out[part] = day
  }
  const text = JSON.stringify(out, null, 2) + '\n'
  if (text !== before) writeFileSync(FILE, text)
  console.log(`updated.json: ${Object.entries(out).map(([k, v]) => `${k} ${v}`).join(' · ')}`)
} catch (e) {
  console.log(`updated.json left as it is (${e.message.split('\n')[0]}): ${before.replace(/\s+/g, ' ')}`)
}
