#!/usr/bin/env node
// Draws the picture an article shows when its link is shared (WhatsApp, X, Facebook, a chat): the cover of the
// article, its figure on the colour of its kind, 1200 × 630. One PNG per article and language, written to
// public/og/blog/<lang>/<slug>.png right before the site is built; the folder is not kept in git.
//
// The letter is the site's own, Chillax, read from the same Fontshare address the pages load it from. If that address
// does not answer, the covers are drawn in the plain letter that ships with Next, and the build goes on all the same.
// Nothing here may stop a deploy: an article whose cover could not be drawn shares the site icon, as before.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { LANGS, ineTables, parsePost } from '../src/lib/blog-parse.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(root, 'public/og/blog')
const W = 1200, H = 630
// The colours of src/styles/tokens.css, as the hex values the drawing library understands.
const PAPER = { dato: '#c3f3ce', guia: '#f7d21a', comparativa: '#c6dfef' }
const INK = '#12161c', INK_2 = '#272c32'
const FONT_CSS = 'https://api.fontshare.com/v2/css?f[]=chillax@500,600&display=swap'

async function fonts() {
  try {
    const css = await (await fetch(FONT_CSS, { signal: AbortSignal.timeout(15000) })).text()
    const out = []
    for (const m of css.matchAll(/@font-face\s*\{[^}]*?url\('([^']+\.ttf)'\)[^}]*?font-weight:\s*(\d+)/g)) {
      const res = await fetch('https:' + m[1], { signal: AbortSignal.timeout(15000) })
      if (res.ok) out.push({ name: 'Chillax', data: await res.arrayBuffer(), weight: Number(m[2]), style: 'normal' })
    }
    if (out.length >= 2) return out
  } catch { /* fall through to the plain letter */ }
  console.log('  (the Chillax letter could not be read from Fontshare: covers are drawn in the plain letter)')
  const plain = readFileSync(join(root, 'node_modules/next/dist/compiled/@vercel/og/noto-sans-v27-latin-regular.ttf'))
  return [500, 600].map(weight => ({ name: 'Chillax', data: plain, weight, style: 'normal' }))
}

const el = (type, style, children) => ({ type, props: { style, children } })

function cover(post, logo) {
  const figure = post.hero[0]
  const size = figure.length <= 3 ? 280 : figure.length <= 5 ? 240 : figure.length <= 7 ? 200 : 164
  return el('div', { width: W, height: H, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '56px 72px 64px', position: 'relative', overflow: 'hidden', background: PAPER[post.kind], color: INK, fontFamily: 'Chillax' }, [
    el('div', { position: 'absolute', right: -150, top: -270, width: 680, height: 680, borderRadius: 340, background: 'rgba(255, 255, 255, 0.32)' }),
    el('div', { display: 'flex', alignItems: 'center' }, [
      { type: 'img', props: { src: logo, width: 76, height: 76, style: { borderRadius: 18 } } },
      el('div', { marginLeft: 20, fontSize: 42, fontWeight: 600, letterSpacing: '-0.02em' }, 'BabyMatch'),
    ]),
    el('div', { display: 'flex', flexDirection: 'column' }, [
      el('div', { fontSize: size, fontWeight: 600, lineHeight: 0.95, letterSpacing: '-0.03em' }, figure),
      el('div', { marginTop: 18, maxWidth: 940, fontSize: 48, fontWeight: 500, lineHeight: 1.2, color: INK_2 }, post.hero[1]),
    ]),
  ])
}

async function main() {
  rmSync(OUT, { recursive: true, force: true })
  const { ImageResponse } = await import(pathToFileURL(join(root, 'node_modules/next/dist/compiled/@vercel/og/index.node.js')).href)
  const ine = ineTables(readFileSync(join(root, 'public/datos/nombres-ine/nombres-con-1000-personas-o-mas.csv'), 'utf8'))
  // public/logo.png holds a JPEG under its name: the address says what the bytes are, or the logo is not drawn.
  const bytes = readFileSync(join(root, 'public/logo.png'))
  const logo = `data:image/${bytes[0] === 0xff && bytes[1] === 0xd8 ? 'jpeg' : 'png'};base64,` + bytes.toString('base64')
  const letter = await fonts()
  const today = new Date().toISOString().slice(0, 10)
  let n = 0
  for (const lang of LANGS) {
    const dir = join(root, 'content/blog', lang)
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir).filter(f => f.endsWith('.md') && f !== 'LEEME.md')) {
      const post = parsePost(readFileSync(join(dir, file), 'utf8'), file.slice(0, -3), ine, lang)
      if (post.date > today) continue
      const png = Buffer.from(await new ImageResponse(cover(post, logo), { width: W, height: H, fonts: letter }).arrayBuffer())
      mkdirSync(join(OUT, lang), { recursive: true })
      writeFileSync(join(OUT, lang, post.slug + '.png'), png)
      n++
    }
  }
  console.log(`${n} article covers drawn in public/og/blog`)
}

main().catch(e => { console.log(`  (the article covers could not be drawn, the site is built without them: ${e instanceof Error ? e.message : e})`) })
