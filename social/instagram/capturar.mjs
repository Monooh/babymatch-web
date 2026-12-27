#!/usr/bin/env node
// Capturas de la app real para las historias de Instagram (los destacados). En inglés, a tamaño de móvil.
//   node social/instagram/capturar.mjs [paso]
// Lee la web publicada (BM_CAPTURE_URL para otra). Todo lo que se ve es inventado y no llega al servidor
// («babymatch:nosync»). Escribe social/instagram/capturas/*.png.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const AQUI = dirname(fileURLToPath(import.meta.url)), OUT = join(AQUI, 'capturas')
const BASE = (process.env.BM_CAPTURE_URL || 'https://babymatch.app').replace(/\/$/, '')
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const VIEW = { width: 390, height: 844, deviceScaleFactor: 3 }
const sleep = ms => new Promise(r => setTimeout(r, ms))
mkdirSync(OUT, { recursive: true })

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars'] })
const rows = await (await fetch(`${BASE}/data/names.en.json`)).json()
const known = rows.filter(r => r[10] === 2 && r[6] >= 4)
const top = g => known.filter(r => r[3] === g && r[6] === 5).map(r => r[0])
const named = ['Hazel', 'Charlotte', 'Violet', 'Nora', 'Ivy', 'Henry', 'Theodore', 'Owen', 'Jack'].map(n => (rows.find(r => r[2] === n) || [])[0]).filter(Boolean)
const liked = named.length === 9 ? named : [...top('f').slice(2, 7), ...top('m').slice(2, 6)]
const now = Date.now()
const state = {
  v: 1, quiz: { gender: 'any', styles: [], origin: 'mine', length: 'any', pop: 'any' }, quizSkipped: false,
  likes: Object.fromEntries(liked.map((id, i) => [id, now - 86400000 * 2 - i * 60000])), nopes: {}, stars: liked.slice(0, 3),
  filters: { g: [], cultures: [], tags: [], letters: [], len: [], pop: [], nativeOnly: true }, list: null, me: 'Ashley', surname: '', partner: null,
  once: { invite_ask: 1, account_ask: 1 }, pay: true, plan: 'free',
}
const partner = { id: 'demo', rev: 1, name: 'Ryan', likes: [...liked.slice(0, 5), ...known.map(r => r[0]).filter(id => !liked.includes(id))], supers: liked.slice(1, 3), at: now }
const withPartner = { ...state, seen: liked.slice(0, 5), partner }
// La ronda final ya jugada: unos duelos resueltos, cuatro finalistas puestos a mano y los apellidos escritos.
const duel = Object.fromEntries(liked.slice(0, 5).map((id, i) => [id, [1000 + (4 - i) * 40, 4]]))
const withFinal = { ...withPartner, surname: 'Miller', final: { duel, pick: null, top: liked.slice(0, 4) } }

async function open(saved) {
  const page = await browser.newPage()
  await page.setViewport(VIEW)
  page.setDefaultTimeout(60000)
  await page.evaluateOnNewDocument((s) => {
    try {
      localStorage.setItem('babymatch:consent', 'no')
      localStorage.setItem('babymatch:nosync', '1')
      addEventListener('DOMContentLoaded', () => { const css = document.createElement('style'); css.textContent = 'nextjs-portal{display:none}'; document.head.append(css) })
      if (s) localStorage.setItem('babymatch:v1', s); else localStorage.removeItem('babymatch:v1')
    } catch {}
  }, saved ? JSON.stringify(saved) : null)
  await page.goto(`${BASE}/en/app`, { waitUntil: 'networkidle0', timeout: 60000 })
  return page
}
const shot = async (page, name) => { await sleep(800); writeFileSync(join(OUT, `${name}.png`), await page.screenshot({ type: 'png' })); console.log('  ' + name) }
const tab = async (page, i) => { await (await page.$$('.tabs .tab'))[i].click(); await sleep(450) }
const seg = async (page, i) => { await (await page.$$('.seg button'))[i].click(); await sleep(500) }
const SOLO = process.argv[2] // un paso suelto: preguntas, sola, premium, pareja, final…
const paso = async (nombre, hace) => { if (SOLO && SOLO !== nombre) return; try { await hace() } catch (e) { console.log(`  ✗ ${nombre}: ${e.message.split('\n')[0]}`) } }

await paso('preguntas', async () => {
  const page = await open(null)
  await page.waitForSelector('.welcome'); await shot(page, 'bienvenida')
  await page.click('.quiz-foot .btn--primary'); await page.waitForSelector('.opt'); await shot(page, 'preguntas')
  await page.close()
})
await paso('sola', async () => {
  const page = await open(state)
  await page.waitForSelector('.card--top'); await shot(page, 'deslizar')
  await page.click('.swipe-bar .btn'); await page.waitForSelector('.sheet-panel'); await shot(page, 'filtros')
  await page.click('.sheet-head .icon-btn')
  await tab(page, 1); await shot(page, 'listas')
  await tab(page, 2); await shot(page, 'megustan')
  await tab(page, 3); await shot(page, 'invitar')
  await page.close()
})
await paso('premium', async () => {
  const page = await open(state)
  await page.waitForSelector('.card--top')
  const pill = await page.$('.swipe-bar .pill')
  if (!pill) throw new Error('no hay botón de «me gusta» de hoy: el pago no está a la vista')
  await pill.click(); await page.waitForSelector('.pw'); await shot(page, 'premium')
  await page.close()
})
await paso('pareja', async () => {
  const page = await open(withPartner)
  await page.waitForSelector('.card--top')
  await tab(page, 3); await shot(page, 'coincidencias')
  await tab(page, 0); await page.waitForSelector('.card--top')
  for (let i = 0; i < 8 && !(await page.$('.overlay')); i++) { await page.click('.deck-actions .btn--primary'); await sleep(900) }
  if (!(await page.$('.overlay'))) throw new Error('no salió el match')
  await shot(page, 'match')
  await page.close()
})
await paso('final', async () => {
  const page = await open(withFinal)
  await page.waitForSelector('.card--top')
  await tab(page, 3)
  const abrir = await page.evaluateHandle(() => [...document.querySelectorAll('.panel .btn')].find(b => /final round/i.test(b.textContent)))
  await abrir.click(); await page.waitForSelector('.seg')
  await seg(page, 0); await shot(page, 'duelo')
  await seg(page, 1); await shot(page, 'finalistas')
  await seg(page, 2); await shot(page, 'votacion')
  await page.close()
})
// La ficha de un nombre en la web, por donde están sus cifras de Estados Unidos.
await paso('ficha', async () => {
  const page = await browser.newPage()
  await page.setViewport(VIEW)
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('babymatch:consent', 'no') } catch {} })
  await page.goto(`${BASE}/en/names/hazel`, { waitUntil: 'networkidle0', timeout: 60000 })
  await shot(page, 'ficha')
  await page.evaluate(() => { const s = document.querySelector('.stats'); if (s) window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - 90) })
  await shot(page, 'ficha-cifras')
  await page.close()
})
await browser.close()
