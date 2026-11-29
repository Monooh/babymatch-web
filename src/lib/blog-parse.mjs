// @ts-check
// An article of the blog, from its Markdown file to what the page prints. Plain JavaScript on purpose: the site reads
// it at build time (src/lib/blog.tsx) and `npm run blog:check` runs the very same code before anything is pushed, so
// an article that would break the build is caught on the computer that wrote it. The format is in content/blog/LEEME.md.

/** @typedef {'es'|'en'|'fr'|'de'|'it'|'pt'} Lang */
/** @typedef {{t:'table',caption:string|null,head:string[],right:boolean[],rows:string[][],note:string|null}} TableBlock */
/** @typedef {{t:'bars',caption:string|null,rows:{label:string,value:string,n:number}[],max:number,note:string|null}} BarsBlock */
/** @typedef {{t:'p',text:string}|{t:'h2',text:string,id:string}|{t:'ul'|'ol'|'key',items:string[]}|{t:'stats',items:[string,string][]}|{t:'callout',label:string|null,text:string}|{t:'note',text:string}|TableBlock|BarsBlock} Block */
/** @typedef {'dato'|'guia'|'comparativa'} Kind */
/** @typedef {{slug:string,lang:Lang,ref:string,title:string,description:string,date:string,updated:string,kind:Kind,video:string|null,hero:[string,string],lead:string,blocks:Block[],faq:[string,string][],faqTitle:string,toc:{id:string,text:string}[],links:string[],words:number,minutes:number}} Post */

export const LANGS = /** @type {const} */ (['es', 'en', 'fr', 'de', 'it', 'pt'])
export const KINDS = /** @type {const} */ (['dato', 'guia', 'comparativa'])
/** The segment of a name page in each language (/es/nombres/lucia, /en/names/lucia). src/lib/blog.tsx checks it against the site's own. */
export const NAME_SEG = /** @type {Record<Lang,string>} */ ({ es: 'nombres', en: 'names', fr: 'prenoms', de: 'vornamen', it: 'nomi', pt: 'nomes' })
/** The one page that exists in Spanish only and every language may link to: the study with the full INE tables. */
export const STUDY_PATH = '/es/datos/nombres-ine'

/** How the last section, the questions, is headed in each language. Anything may follow: "Preguntas frecuentes sobre Enzo". */
const FAQ_HEAD = /** @type {Record<Lang,RegExp>} */ ({
  es: /^preguntas\b/i, en: /^(frequently asked questions|faqs?|questions)\b/i, fr: /^(questions fréquentes|foire aux questions|faq)/i,
  de: /^(häufige fragen|häufig gestellte fragen|faq)/i, it: /^domande frequenti/i, pt: /^perguntas frequentes/i,
})
// Thousands and decimals as each language writes them: 23.691 and 6,8 in Spanish, 23,691 and 6.8 in English.
const SEP = /** @type {Record<Lang,[string,string]>} */ ({ es: ['.', ','], en: [',', '.'], fr: ['\u202f', ','], de: ['.', ','], it: ['.', ','], pt: ['.', ','] })
const INE_T = /** @type {Record<Lang,{head:string[],sex:Record<string,string>,nd:string,note:string}>} */ ({
  es: { head: ['Nombre', 'Sexo', 'Personas en España', 'Edad media', 'Nacidos desde 2010'], sex: { mujer: 'Mujer', hombre: 'Hombre' }, nd: 's. d.', note: 'Fuente: INE, residentes a 1 de enero de 2025. Elaboración: BabyMatch. «< 5»: el INE no publica las celdas con menos de cinco personas; «s. d.»: sin datos por década.' },
  en: { head: ['Name', 'Sex', 'People in Spain', 'Average age', 'Born since 2010'], sex: { mujer: 'Female', hombre: 'Male' }, nd: 'n/a', note: 'Source: INE (Spain’s National Statistics Institute), residents on 1 January 2025. Compiled by BabyMatch. “< 5”: INE does not publish cells with fewer than five people; “n/a”: no breakdown by decade.' },
  fr: { head: ['Prénom', 'Sexe', 'Personnes en Espagne', 'Âge moyen', 'Nés depuis 2010'], sex: { mujer: 'Femme', hombre: 'Homme' }, nd: 'n. d.', note: 'Source : INE (Institut national de statistique espagnol), résidents au 1er janvier 2025. Élaboration : BabyMatch. « < 5 » : l’INE ne publie pas les cases de moins de cinq personnes ; « n. d. » : pas de détail par décennie.' },
  de: { head: ['Name', 'Geschlecht', 'Personen in Spanien', 'Durchschnittsalter', 'Seit 2010 geboren'], sex: { mujer: 'Weiblich', hombre: 'Männlich' }, nd: 'k. A.', note: 'Quelle: INE (spanisches Statistikamt), Einwohner am 1. Januar 2025. Auswertung: BabyMatch. „< 5“: Das INE veröffentlicht keine Felder mit weniger als fünf Personen; „k. A.“: keine Aufschlüsselung nach Jahrzehnten.' },
  it: { head: ['Nome', 'Sesso', 'Persone in Spagna', 'Età media', 'Nati dal 2010'], sex: { mujer: 'Femmina', hombre: 'Maschio' }, nd: 'n. d.', note: 'Fonte: INE (Istituto nazionale di statistica spagnolo), residenti al 1º gennaio 2025. Elaborazione: BabyMatch. «< 5»: l’INE non pubblica le celle con meno di cinque persone; «n. d.»: senza dettaglio per decennio.' },
  pt: { head: ['Nome', 'Sexo', 'Pessoas na Espanha', 'Idade média', 'Nascidos desde 2010'], sex: { mujer: 'Feminino', hombre: 'Masculino' }, nd: 's. d.', note: 'Fonte: INE (Instituto Nacional de Estatística da Espanha), residentes em 1º de janeiro de 2025. Elaboração: BabyMatch. “< 5”: o INE não publica as células com menos de cinco pessoas; “s. d.”: sem dados por década.' },
})

const DATE = /^\d{4}-\d{2}-\d{2}$/
const isDate = (/** @type {string} */ s) => DATE.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s
const cells = (/** @type {string} */ line) => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())
const bold = (/** @type {string} */ s) => /^\*\*[^*].*\*\*$/.test(s) && !s.slice(2, -2).includes('**')
const plain = (/** @type {string} */ s) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/`/g, '')
const idOf = (/** @type {string} */ s) => plain(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
const count = (/** @type {string} */ s) => s.split(/\s+/).filter(Boolean).length

/** The number a figure starts with, read as its language writes it: "6,8 años" is 6.8 in Spanish, "23,691" is 23691 in English. */
export function toNumber(/** @type {string} */ s, /** @type {Lang} */ lang) {
  const m = s.trim().match(/^[\d.,\s\u00a0\u202f]*\d/)
  if (!m) return NaN
  const x = m[0].replace(/[\s\u00a0\u202f]/g, '')
  return Number(lang === 'en' ? x.replace(/,/g, '') : x.replace(/\./g, '').replace(',', '.'))
}

/**
 * The INE figures of a few names as a table, straight from the file the study page serves. A name is written as in
 * the file ("Enzo"); when it exists for both sexes, "Trinidad (mujer)" or "Cruz (hombre)" says which, in every language.
 * @param {string} csv  public/datos/nombres-ine/nombres-con-1000-personas-o-mas.csv
 * @returns {(names: string[], lang: Lang) => TableBlock}
 */
export function ineTables(csv) {
  const lines = csv.replace(/^\uFEFF/, '').trimEnd().split('\n').map(l => l.split(';'))
  const col = Object.fromEntries(lines[0].map((h, i) => [h.trim(), i]))
  for (const h of ['nombre', 'sexo', 'personas', 'edad_media', 'desglose_por_decadas', 'nacidos_desde_2010', 'ficha_babymatch']) if (!(h in col)) throw new Error(`the INE file has no column "${h}"`)
  const rows = lines.slice(1)
  const fold = (/** @type {string} */ s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
  return (names, lang) => {
    const T = INE_T[lang], [thou, dec] = SEP[lang]
    const thousands = (/** @type {string} */ n) => n.replace(/\B(?=(\d{3})+(?!\d))/g, thou)
    if (!names.length || names.length > 15) throw new Error('::ine takes between 1 and 15 names')
    const out = names.map(spec => {
      const m = spec.match(/^(.+?)\s*(?:\((mujer|hombre)\))?$/i)
      const want = fold(m ? m[1] : spec), sex = m && m[2] ? fold(m[2]) : ''
      const found = rows.filter(r => fold(r[col.nombre]) === want && (!sex || fold(r[col.sexo]) === sex)).sort((a, b) => Number(b[col.personas]) - Number(a[col.personas]))[0]
      if (!found) throw new Error(`::ine: "${spec}" is not in the INE file (names with 1,000 people or more)`)
      const slug = ((found[col.ficha_babymatch] || '').trim().match(/\/nombres\/([^/#?]+)$/) || [])[1]
      const since = found[col.desglose_por_decadas].trim() !== 'sí' ? T.nd : found[col.nacidos_desde_2010].trim() ? thousands(found[col.nacidos_desde_2010].trim()) : '< 5'
      return [slug ? `[${found[col.nombre]}](/${lang}/${NAME_SEG[lang]}/${slug})` : found[col.nombre], T.sex[fold(found[col.sexo])] || found[col.sexo].trim(), thousands(found[col.personas].trim()), found[col.edad_media].trim().replace(',', dec), since]
    })
    return { t: 'table', caption: null, head: T.head, right: [false, false, true, true, true], rows: out, note: T.note }
  }
}

/**
 * @param {string} text  the Markdown file
 * @param {string} slug  its file name without ".md": the address of the article
 * @param {(names: string[], lang: Lang) => TableBlock} ine
 * @param {Lang} [lang]  the folder it is in
 * @returns {Post}
 */
export function parsePost(text, slug, ine, lang = 'es') {
  const fail = (/** @type {string} */ why) => { throw new Error(`blog/${lang}/${slug}.md: ${why}`) }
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
  for (const k of Object.keys(meta)) if (!['title', 'description', 'date', 'updated', 'kind', 'video', 'hero', 'ref'].includes(k)) fail(`unknown key "${k}"`)
  const { title = '', description = '', date = '', kind = '' } = meta
  if (title.length < 20 || title.length > 70) fail(`the title has ${title.length} characters: between 20 and 70`)
  if (description.length < 90 || description.length > 165) fail(`the description has ${description.length} characters: between 90 and 165`)
  if (!isDate(date)) fail('date must be a real day written YYYY-MM-DD')
  const updated = meta.updated || date
  if (!isDate(updated) || updated < date) fail('updated must be a real day, not before date')
  if (!(/** @type {readonly string[]} */ (KINDS)).includes(kind)) fail(`kind must be one of: ${KINDS.join(', ')}`)
  const video = meta.video || null
  if (video && !/^https:\/\/(www\.youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)[\w-]{6,}/.test(video)) fail('video must be the address of a YouTube video')
  // The figure of the cover: "6,8 | años de media tienen quienes se llaman Enzo".
  const hero = (meta.hero || '').split('|').map(s => s.trim())
  if (hero.length !== 2 || !hero[0] || hero[0].length > 9 || hero[1].length < 12 || hero[1].length > 80) fail('hero must be "figure | what it counts": a figure of 9 characters at most, a bar, and 12 to 80 characters saying what it is')
  // Which article this one translates: the file name of the Spanish one. A Spanish article is its own.
  const ref = meta.ref || slug
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(ref)) fail('ref must be the file name of the Spanish article, without ".md"')
  if (lang === 'es' && ref !== slug) fail('a Spanish article takes no ref: it is the original')

  const lines = src.slice(fm[0].length).split('\n')
  /** @type {Block[]} */
  const blocks = []
  /** @type {[string,string][]} */
  const faq = []
  let lead = '', faqTitle = '', keyNext = false, pending = /** @type {string|null} */ (null)
  const figure = () => { const last = blocks[blocks.length - 1]; return last && (last.t === 'table' || last.t === 'bars') ? last : null }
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
      if (faqTitle) fail('the questions must be the last section')
      if (FAQ_HEAD[lang].test(h)) faqTitle = h; else blocks.push({ t: 'h2', text: h, id: idOf(h) })
      continue
    }
    if (faqTitle) {
      if (line.startsWith('### ')) faq.push([line.slice(4).trim(), ''])
      else if (!faq.length) fail('under the questions heading each question is a "### " line with its answer below')
      else faq[faq.length - 1][1] = (faq[faq.length - 1][1] + ' ' + plain(line)).trim()
      continue
    }
    if (line.startsWith('### ')) fail('"### " is only for the questions at the end; use "## " for sections')
    if (keyNext && !/^-\s/.test(line)) fail('"::key" must be followed by a list of "- " lines')
    if (line === '::key') {
      if (blocks.some(b => b.t === 'key')) fail('only one "::key" list per article')
      keyNext = true
      continue
    }
    if (line.startsWith('::ine ')) { const t = ine(line.slice(6).split(',').map(s => s.trim()).filter(Boolean), lang); t.caption = pending; pending = null; blocks.push(t); continue }
    if (line.startsWith('::stats ')) {
      const items = line.slice(8).split(' | ').map(s => { const k = s.indexOf(' = '); return /** @type {[string,string]} */ (k < 0 ? ['', ''] : [s.slice(0, k).trim(), s.slice(k + 3).trim()]) })
      if (items.length < 2 || items.length > 4 || items.some(([v, l]) => !v || v.length > 12 || l.length < 6 || l.length > 60)) fail('"::stats" takes 2 to 4 figures as "figure = what it counts", separated by " | "; a figure of 12 characters at most')
      blocks.push({ t: 'stats', items })
      continue
    }
    if (line.startsWith('::bars ')) {
      const rows = line.slice(7).split(' | ').map(s => { const k = s.lastIndexOf(' = '); const value = k < 0 ? '' : s.slice(k + 3).trim(); return { label: k < 0 ? '' : s.slice(0, k).trim(), value, n: toNumber(value, lang) } })
      if (rows.length < 2 || rows.length > 15 || rows.some(r => !r.label || !(r.n >= 0))) fail('"::bars" takes 2 to 15 rows as "label = figure", separated by " | "; each figure must start with a number')
      const max = Math.max(...rows.map(r => r.n))
      if (!(max > 0)) fail('"::bars": every figure is zero')
      blocks.push({ t: 'bars', caption: pending, rows, max, note: null })
      pending = null
      continue
    }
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
    // "^ Source: …" is the small print under the table or chart right above it.
    if (line.startsWith('^ ')) { const f = figure(), text = line.slice(2).trim(); if (f && !f.note) f.note = text; else blocks.push({ t: 'note', text }); continue }
    // "> **Label.** text" is a box set apart: a warning, a detail worth stopping at.
    if (line.startsWith('> ')) {
      const m = line.slice(2).trim().match(/^\*\*(.+?)\*\*\s*(.+)$/)
      const last = blocks[blocks.length - 1]
      if (last && last.t === 'callout' && lines[i - 1].trim().startsWith('>')) last.text += ' ' + line.slice(2).trim()
      else blocks.push(m ? { t: 'callout', label: m[1].replace(/[.:]$/, ''), text: m[2] } : { t: 'callout', label: null, text: line.slice(2).trim() })
      continue
    }
    const list = line.match(/^(-|\d+\.)\s+(.*)$/)
    if (list) {
      const t = keyNext ? 'key' : list[1] === '-' ? 'ul' : 'ol', last = blocks[blocks.length - 1]
      keyNext = false
      if (last && (last.t === 'ul' || last.t === 'ol' || last.t === 'key') && (last.t === t || (last.t === 'key' && t === 'ul')) && lines[i - 1].trim()) last.items.push(list[2]); else blocks.push({ t, items: [list[2]] })
      continue
    }
    // A line all in bold right before a table or a chart is its caption.
    if (bold(line)) { pending = line.slice(2, -2); continue }
    blocks.push({ t: 'p', text: line })
  }
  if (pending !== null) blocks.push({ t: 'p', text: `**${pending}**` })
  if (keyNext) fail('"::key" must be followed by a list of "- " lines')
  const key = blocks.find(b => b.t === 'key')
  if (key && key.t === 'key' && (key.items.length < 2 || key.items.length > 5)) fail('the "::key" list takes 2 to 5 lines')
  if (count(lead) < 20) fail('the summary must say the answer in at least 20 words')
  if (!faqTitle || faq.length < 2 || faq.some(([q, a]) => !/[?？]$/.test(q) || count(a) < 12)) fail('at least two questions at the end, each ending in "?" with an answer of 12 words or more')
  const said = (/** @type {Block} */ b) => {
    switch (b.t) {
      case 'p': case 'h2': case 'note': return b.text
      case 'callout': return (b.label || '') + ' ' + b.text
      case 'table': return b.rows.flat().join(' ')
      case 'bars': return b.rows.map(r => r.label + ' ' + r.value).join(' ')
      case 'stats': return b.items.flat().join(' ')
      default: return b.items.join(' ')
    }
  }
  const words = count(plain([lead, ...blocks.map(said), ...faq.flat()].join(' ')))
  if (words < 250) fail(`it has ${words} words: 250 at least`)
  const toc = blocks.flatMap(b => (b.t === 'h2' ? [{ id: b.id, text: plain(b.text) }] : []))
  if (!toc.length) fail('it needs at least one "## " section')
  if (new Set(toc.map(x => x.id)).size !== toc.length) fail('two sections have the same heading')
  const links = [...src.matchAll(/\]\(([^)\s]+)\)/g)].map(m => m[1])
  const own = new RegExp(`^/${lang}(/|$)`)
  for (const l of links) if (!own.test(l) && !l.startsWith('https://') && l !== STUDY_PATH) fail(`links are "/${lang}/…" on this site, "${STUDY_PATH}" for the study, or full "https://" addresses: ${l}`)
  return { slug, lang, ref, title, description, date, updated, kind: /** @type {Kind} */ (kind), video, hero: [hero[0], hero[1]], lead, blocks, faq, faqTitle, toc, links, words, minutes: Math.max(1, Math.round(words / 220)) }
}
