// @ts-check
// An article of the blog, from its Markdown file to what the page prints. Plain JavaScript on purpose: the site reads
// it at build time (src/lib/blog.tsx) and `npm run blog:check` runs the very same code before anything is pushed, so
// an article that would break the build is caught on the computer that wrote it. The format is in content/blog/LEEME.md.

/** @typedef {{t:'p',text:string}|{t:'h2',text:string,id:string}|{t:'ul'|'ol',items:string[]}|{t:'table',caption:string|null,head:string[],right:boolean[],rows:string[][],note:string|null}} Block */
/** @typedef {'dato'|'guia'|'comparativa'} Kind */
/** @typedef {{slug:string,title:string,description:string,date:string,updated:string,kind:Kind,video:string|null,lead:string,blocks:Block[],faq:[string,string][],links:string[],words:number}} Post */

export const KINDS = /** @type {const} */ (['dato', 'guia', 'comparativa'])
const FAQ_HEAD = /^preguntas( frecuentes)?$/i
const DATE = /^\d{4}-\d{2}-\d{2}$/
const isDate = (/** @type {string} */ s) => DATE.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s
const cells = (/** @type {string} */ line) => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())
const bold = (/** @type {string} */ s) => /^\*\*[^*].*\*\*$/.test(s) && !s.slice(2, -2).includes('**')
const plain = (/** @type {string} */ s) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/`/g, '')
const idOf = (/** @type {string} */ s) => plain(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)

/**
 * The INE figures of a few names as a table, straight from the file the study page serves. A name is written as in
 * the file ("Enzo"); when it exists for both sexes, "Trinidad (mujer)" or "Cruz (hombre)" says which.
 * @param {string} csv  public/datos/nombres-ine/nombres-con-1000-personas-o-mas.csv
 * @returns {(names: string[]) => Block}
 */
export function ineTables(csv) {
  const lines = csv.replace(/^﻿/, '').trimEnd().split('\n').map(l => l.split(';'))
  const col = Object.fromEntries(lines[0].map((h, i) => [h.trim(), i]))
  for (const h of ['nombre', 'sexo', 'personas', 'edad_media', 'desglose_por_decadas', 'nacidos_desde_2010', 'ficha_babymatch']) if (!(h in col)) throw new Error(`the INE file has no column "${h}"`)
  const rows = lines.slice(1)
  const fold = (/** @type {string} */ s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
  const thousands = (/** @type {string} */ n) => n.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return names => {
    if (!names.length || names.length > 15) throw new Error('::ine takes between 1 and 15 names')
    const out = names.map(spec => {
      const m = spec.match(/^(.+?)\s*(?:\((mujer|hombre)\))?$/i)
      const want = fold(m ? m[1] : spec), sex = m && m[2] ? fold(m[2]) : ''
      const found = rows.filter(r => fold(r[col.nombre]) === want && (!sex || fold(r[col.sexo]) === sex)).sort((a, b) => Number(b[col.personas]) - Number(a[col.personas]))[0]
      if (!found) throw new Error(`::ine: "${spec}" is not in the INE file (names with 1,000 people or more)`)
      const page = (found[col.ficha_babymatch] || '').trim().replace(/^https:\/\/babymatch\.app/, '')
      const since = found[col.desglose_por_decadas].trim() !== 'sí' ? 's. d.' : found[col.nacidos_desde_2010].trim() ? thousands(found[col.nacidos_desde_2010].trim()) : '< 5'
      return [page ? `[${found[col.nombre]}](${page})` : found[col.nombre], found[col.sexo].trim(), thousands(found[col.personas].trim()), found[col.edad_media].trim(), since]
    })
    return {
      t: 'table', caption: null, head: ['Nombre', 'Sexo', 'Personas en España', 'Edad media', 'Nacidos desde 2010'], right: [false, false, true, true, true], rows: out,
      note: 'Fuente: INE, residentes a 1 de enero de 2025. Elaboración: BabyMatch. «< 5»: el INE no publica las celdas con menos de cinco personas; «s. d.»: sin datos por década.',
    }
  }
}

/**
 * @param {string} text  the Markdown file
 * @param {string} slug  its file name without ".md": the address of the article
 * @param {(names: string[]) => Block} ine
 * @returns {Post}
 */
export function parsePost(text, slug, ine) {
  const fail = (/** @type {string} */ why) => { throw new Error(`blog/${slug}.md: ${why}`) }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80) fail('the file name must be lower-case words joined by hyphens, 80 characters at most')
  const src = text.replace(/\r\n/g, '\n')
  const fm = src.match(/^---\n([\s\S]*?)\n---\n/)
  if (!fm) return fail('it must start with a block between two lines of "---"')
  /** @type {Record<string,string>} */
  const meta = {}
  for (const line of fm[1].split('\n')) {
    if (!line.trim()) continue
    const m = line.match(/^([a-z]+):\s*(.+)$/)
    if (!m) return fail(`this line of the heading block is not "key: value": ${line}`)
    meta[m[1]] = m[2].trim()
  }
  for (const k of Object.keys(meta)) if (!['title', 'description', 'date', 'updated', 'kind', 'video'].includes(k)) fail(`unknown key "${k}"`)
  const { title = '', description = '', date = '', kind = '' } = meta
  if (title.length < 20 || title.length > 70) fail(`the title has ${title.length} characters: between 20 and 70`)
  if (description.length < 90 || description.length > 165) fail(`the description has ${description.length} characters: between 90 and 165`)
  if (!isDate(date)) fail('date must be a real day written YYYY-MM-DD')
  const updated = meta.updated || date
  if (!isDate(updated) || updated < date) fail('updated must be a real day, not before date')
  if (!(/** @type {readonly string[]} */ (KINDS)).includes(kind)) fail(`kind must be one of: ${KINDS.join(', ')}`)
  const video = meta.video || null
  if (video && !/^https:\/\/(www\.youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)[\w-]{6,}/.test(video)) fail('video must be the address of a YouTube video')

  const lines = src.slice(fm[0].length).split('\n')
  /** @type {Block[]} */
  const blocks = []
  /** @type {[string,string][]} */
  const faq = []
  let lead = '', inFaq = false, pending = /** @type {string|null} */ (null)
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    if (/<\/?[a-z][^>]*>/i.test(line)) fail(`no HTML, only Markdown: ${line.slice(0, 60)}`)
    if (line.startsWith('# ')) fail('no "# " heading: the title is in the heading block')
    if (!lead) {
      if (!bold(line)) fail('the first paragraph must be the summary, all of it in **bold**')
      lead = line.slice(2, -2)
      continue
    }
    if (line.startsWith('## ')) {
      const h = line.slice(3).trim()
      if (inFaq) fail('the questions must be the last section')
      if (FAQ_HEAD.test(h)) inFaq = true; else blocks.push({ t: 'h2', text: h, id: idOf(h) })
      continue
    }
    if (inFaq) {
      if (line.startsWith('### ')) faq.push([line.slice(4).trim(), ''])
      else if (!faq.length) fail('under "Preguntas frecuentes" each question is a "### " line with its answer below')
      else faq[faq.length - 1][1] = (faq[faq.length - 1][1] + ' ' + plain(line)).trim()
      continue
    }
    if (line.startsWith('### ')) fail('"### " is only for the questions at the end; use "## " for sections')
    if (line.startsWith('::ine ')) { const t = ine(line.slice(6).split(',').map(s => s.trim()).filter(Boolean)); if (t.t === 'table') t.caption = pending; pending = null; blocks.push(t); continue }
    if (line.startsWith('|')) {
      const head = cells(line), sep = cells(lines[++i] || '')
      if (sep.length !== head.length || !sep.every(c => /^:?-{3,}:?$/.test(c))) fail('a table needs its line of |---| under the header, with as many columns')
      /** @type {string[][]} */
      const rows = []
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) { const r = cells(lines[++i]); if (r.length !== head.length) fail(`a table row has ${r.length} columns and the header ${head.length}`); rows.push(r) }
      if (!rows.length) fail('a table with no rows')
      blocks.push({ t: 'table', caption: pending, head, right: sep.map(c => c.endsWith(':')), rows, note: null })
      pending = null
      continue
    }
    if (pending !== null) { blocks.push({ t: 'p', text: `**${pending}**` }); pending = null }
    const list = line.match(/^(-|\d+\.)\s+(.*)$/)
    if (list) {
      const t = list[1] === '-' ? 'ul' : 'ol', last = blocks[blocks.length - 1]
      if (last && last.t === t && lines[i - 1].trim()) last.items.push(list[2]); else blocks.push({ t, items: [list[2]] })
      continue
    }
    // A line all in bold right before a table is its caption.
    if (bold(line)) { pending = line.slice(2, -2); continue }
    blocks.push({ t: 'p', text: line })
  }
  if (pending !== null) blocks.push({ t: 'p', text: `**${pending}**` })
  if (lead.split(/\s+/).length < 20) fail('the summary must say the answer in at least 20 words')
  if (faq.length < 2 || faq.some(([q, a]) => !/[?？]$/.test(q) || a.split(/\s+/).length < 12)) fail('at least two questions at the end, each ending in "?" with an answer of 12 words or more')
  const body = [lead, ...blocks.map(b => (b.t === 'p' || b.t === 'h2' ? b.text : b.t === 'table' ? b.rows.flat().join(' ') : b.items.join(' '))), ...faq.flat()].join(' ')
  const words = plain(body).split(/\s+/).filter(Boolean).length
  if (words < 250) fail(`it has ${words} words: 250 at least`)
  if (!blocks.some(b => b.t === 'h2')) fail('it needs at least one "## " section')
  const links = [...src.matchAll(/\]\(([^)\s]+)\)/g)].map(m => m[1])
  for (const l of links) if (!/^(\/es(\/|$)|https:\/\/)/.test(l)) fail(`links are "/es/…" on this site or full "https://" addresses: ${l}`)
  return { slug, title, description, date, updated, kind: /** @type {Kind} */ (kind), video, lead, blocks, faq, links, words }
}
