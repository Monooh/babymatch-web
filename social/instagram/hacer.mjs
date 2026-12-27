#!/usr/bin/env node
// Las historias de los destacados de Instagram: las «páginas» que ve quien llega al perfil desde un vídeo.
//   node social/instagram/hacer.mjs            todas
//   node social/instagram/hacer.mjs price      solo ese destacado
//   node social/instagram/hacer.mjs fijadas    solo las tres publicaciones fijadas (salida/en/fijadas/)
// Cada destacado es una carpeta de social/instagram/salida/en/ con sus historias en orden (01.png, 02.png...) y su
// portada (portada.png), a 1080 × 1920, más la tarjeta que hace de portada (00.png, o la última si cierra). Las pantallas son capturas de la app real (capturar.mjs). Los textos dicen lo
// que dicen la web y la app, en inglés americano desde el 27-12-2026: si cambia el precio o el límite diario, se cambia aquí (PRECIO, LIKES) y se rehacen.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, '..', '..'), OUT = join(AQUI, 'salida', 'en')
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PRECIO = '$9.99', LIKES = 5, SUPERS = 1, NOMBRES = '9,500'
const LANZAMIENTO = 'Through December 31, 2026, it’s $4.99.' // se quita al rehacerlas en 2027
const foto = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`
const captura = (n) => foto(join(AQUI, 'capturas', `${n}.png`))
// public/logo.png guarda un JPEG con ese nombre.
const LOGO = `data:image/jpeg;base64,${readFileSync(join(RAIZ, 'public', 'logo.png')).toString('base64')}`

// Los colores de la web (src/styles/tokens.css), en hex.
const COLOR = { verde: '#c3f3ce', pera: '#f7d21a', azul: '#c6dfef', rosa: '#f9cdd0', lila: '#dcd2f7' }

const CTA = { tipo: 'cta', titulo: 'Try it tonight', texto: 'It opens right in your phone’s browser. Free to start. No sign-up, nothing to download.' }

const DESTACADOS = [
  {
    clave: 'how-it-works', nombre: 'How it works', etiqueta: 'How it works', color: 'verde', icono: 'corazon',
    tarjeta: { titulo: 'Find the one you both love', pie: 'babymatch.app', final: true },
    historias: [
      { tipo: 'pantalla', titulo: 'Swipe your way to a baby name', texto: 'Like a dating app, but for baby names. You only see the ones you both like.', captura: 'deslizar' },
      { tipo: 'pantalla', paso: 1, titulo: 'Six quick questions', texto: 'Girl, boy or a surprise, the styles you love… They decide which names you see first.', captura: 'preguntas' },
      { tipo: 'pantalla', paso: 2, titulo: 'Swipe', texto: 'Heart if you like it, X if you don’t. Every name comes with its meaning and origin.', captura: 'deslizar', foco: 'abajo' },
      { tipo: 'pantalla', paso: 3, titulo: 'Invite your partner', texto: 'Text them a link. You each swipe on your own phone, whenever you want.', captura: 'invitar' },
      { tipo: 'pantalla', paso: 4, titulo: 'It’s a match!', texto: 'When you both like a name, it shows up on both phones. Nobody sees what you passed on.', captura: 'match' },
      { tipo: 'pantalla', paso: 5, titulo: 'Your short list', texto: 'Only the names you agree on. That’s where the name comes from.', captura: 'coincidencias' },
      CTA,
    ],
  },
  {
    clave: 'final-round', nombre: 'Final round', etiqueta: 'The final round', color: 'azul', icono: 'copa',
    tarjeta: { titulo: 'The final round', pie: 'How to get down to one name' },
    historias: [
      { tipo: 'pantalla', titulo: 'Too many favorites?', texto: 'The final round gets you down to one. It takes three steps.', captura: 'megustan' },
      { tipo: 'pantalla', paso: 1, titulo: 'Head to head', texto: 'Two at a time. Tap the one you like more and the list ranks itself.', captura: 'duelo' },
      { tipo: 'pantalla', paso: 2, titulo: 'With your last name', texto: 'See and hear each finalist with your last name. It tells you if they rhyme or repeat a letter.', captura: 'finalistas' },
      { tipo: 'pantalla', paso: 3, titulo: 'Let the family vote', texto: 'Send them a link with your finalists. They vote without downloading anything and you see the results.', captura: 'votacion' },
      CTA,
    ],
  },
  {
    clave: 'price', nombre: 'Price', etiqueta: 'Price', color: 'pera', icono: 'dolar',
    tarjeta: { titulo: 'The price', pie: 'What’s free and what isn’t' },
    historias: [
      { tipo: 'cifras', titulo: 'How much is it?', texto: 'It’s free to start. No sign-up, no download and no ads.', cifras: [['$0', 'to start'], [String(LIKES), 'likes a day'], [String(SUPERS), 'superlike a day']], nota: 'Passing on a name never has a limit. And tomorrow you get your ' + LIKES + ' likes back.' },
      { tipo: 'lista', titulo: 'Premium: ' + PRECIO, texto: `One payment. It’s not a subscription. ${LANZAMIENTO}`, puntos: ['Unlimited likes', 'Unlimited superlikes', 'Covers both of you: one pays, you both have it', 'Secure checkout with Stripe'] },
      { tipo: 'pantalla', titulo: 'Only if you want to keep going today', texto: 'Premium comes up when you run out of likes for the day. If not, you keep going free tomorrow.', captura: 'premium', foco: 'abajo' },
      CTA,
    ],
  },
  {
    clave: 'names', nombre: 'Names', etiqueta: 'The names', color: 'lila', icono: 'letras',
    tarjeta: { titulo: 'The names', pie: 'How many, and how to find yours' },
    historias: [
      { tipo: 'pantalla', titulo: `More than ${NOMBRES} names`, texto: 'For girls, for boys and unisex. Each one with its meaning and origin.', captura: 'deslizar' },
      { tipo: 'pantalla', titulo: 'Filters', texto: 'By origin, by style, by letter, short or long, popular or rare.', captura: 'filtros' },
      { tipo: 'pantalla', titulo: 'Lists by theme', texto: 'Vintage, Irish, short, nature names… Open one and swipe only those.', captura: 'listas' },
      { tipo: 'pantalla', titulo: 'Real U.S. numbers', texto: 'On our website, every name’s page shows how many babies got it, year by year, from the Social Security Administration.', captura: 'ficha-cifras' },
      CTA,
    ],
  },
  {
    clave: 'questions', nombre: 'Questions', etiqueta: 'Questions', color: 'rosa', icono: 'duda',
    tarjeta: { titulo: 'Questions', pie: 'Quick answers' },
    historias: [
      { tipo: 'duda', titulo: 'Do I have to download anything?', texto: 'No. BabyMatch is a website: it opens in the browser on your phone or computer. It’s not in the app stores.' },
      { tipo: 'duda', titulo: 'Do I have to sign up?', texto: 'Not to start. If you want to save your list and open it on another phone, you make an account with your email and a code. No password.' },
      { tipo: 'duda', titulo: 'Can my partner see what I pass on?', texto: 'No. You each swipe on your own, and you only see the names you both like.' },
      { tipo: 'duda', titulo: 'What if we don’t know if it’s a boy or a girl?', texto: 'Swipe girl names and boy names at the same time, or filter by one once you know.' },
      { tipo: 'duda', titulo: 'Where are my names saved?', texto: 'In your browser, with a copy on our server so you don’t lose them. You can erase everything from the menu in the app.' },
      { ...CTA, titulo: 'Another question?', texto: 'Send us a message right here on Instagram. Or just try it: it’s free to start.' },
    ],
  },
]

// Las tres publicaciones fijadas: la primera fila de la cuadrícula del perfil. Son carruseles de 1080 × 1350 y
// cuentan lo mismo que los destacados, para quien mira el feed y no los abre. La tapa es lo que se ve en la
// cuadrícula, que la recorta a 3:4 por el centro: el título va en grande y lejos de los bordes.
const PASOS = DESTACADOS[0].historias, PRECIOS = DESTACADOS[2].historias, DUDAS = DESTACADOS[4].historias
const FIJADAS = [
  {
    clave: 'what-is-it', nombre: 'What is BabyMatch?', etiqueta: 'What it is', color: 'verde',
    tapa: { titulo: 'What is BabyMatch?', texto: 'Your baby’s name, one swipe at a time', captura: 'deslizar' },
    historias: [
      { tipo: 'pantalla', titulo: 'One name at a time', texto: 'Heart if you like it, X if you don’t. Every name comes with its meaning and origin.', captura: 'deslizar', foco: 'abajo' },
      { tipo: 'pantalla', titulo: 'Each on your own phone', texto: 'Text your partner a link and they swipe whenever they want. Nobody sees what you passed on.', captura: 'invitar' },
      { tipo: 'pantalla', titulo: 'You only see the matches', texto: 'When you both like a name, it’s a match. Your short list builds itself.', captura: 'match' },
      { tipo: 'lista', titulo: 'What’s inside', puntos: [`More than ${NOMBRES} names`, 'The meaning and origin of each one', 'Filters for your style', 'A final round to pick the one'] },
      CTA,
    ],
    pie: 'BabyMatch helps the two of you pick your baby’s name. You each swipe names on your own phone, and you only see the ones you both like.\n\nIt opens in your browser, there’s nothing to download, and it’s free to start 👉 babymatch.app (link in bio).\n\n#babynames #pregnant #momtobe #babynameideas',
  },
  {
    clave: 'how-to-use-it', nombre: 'How to use it', etiqueta: 'How to use it', color: 'azul',
    tapa: { titulo: 'How to<br>use it', texto: 'Five steps, from the first name to the one', captura: 'preguntas' },
    historias: [
      PASOS[1], PASOS[2], PASOS[3],
      { ...PASOS[5], paso: 4 },
      { tipo: 'pantalla', paso: 5, titulo: 'The final round', texto: 'Names go head to head, you hear them with your last name and the family votes. You end up with one.', captura: 'duelo' },
      CTA,
    ],
    pie: 'From the first name to the one, in five steps: answer six questions, swipe, text your partner the link, see which names you both like, and let the final round get you down to one.\n\nFree to start at babymatch.app (link in bio).\n\n#babynames #pregnant #momtobe #dadtobe',
  },
  {
    clave: 'how-much', nombre: 'How much is it?', etiqueta: 'Price', color: 'pera',
    tapa: { titulo: 'How much is it?', texto: 'Free to start. And there’s a Premium you pay for once.', sello: ['$0', 'to start'] },
    historias: [PRECIOS[0], PRECIOS[1], DUDAS[0], DUDAS[1], CTA],
    pie: `It’s free to start: no sign-up, no download and no ads. You get ${LIKES} likes and ${SUPERS} superlike a day, and passing on a name never has a limit.\n\nWant to keep going? Premium is ${PRECIO}, one time (it’s not a subscription), and it covers both of you. ${LANZAMIENTO}\n\nbabymatch.app (link in bio).\n\n#babynames #pregnant #momtobe`,
  },
]

const ICONOS = {
  corazon: '<svg viewBox="0 0 100 100"><path d="M50 84 C10 58 14 22 38 22 C46 22 50 28 50 32 C50 28 54 22 62 22 C86 22 90 58 50 84 Z" fill="#12161c"/></svg>',
  copa: '<svg viewBox="0 0 100 100"><path d="M30 18h40v22a20 20 0 0 1-40 0z" fill="#12161c"/><path d="M30 24H16c0 16 6 24 18 26M70 24h14c0 16-6 24-18 26" fill="none" stroke="#12161c" stroke-width="7" stroke-linecap="round"/><rect x="45" y="58" width="10" height="14" fill="#12161c"/><rect x="32" y="72" width="36" height="10" rx="5" fill="#12161c"/></svg>',
  dolar: '<span>$</span>', letras: '<span>Aa</span>', duda: '<span>?</span>',
}

const CSS = `
*{box-sizing:border-box} html,body{margin:0}
body{width:1080px;height:1920px;position:relative;overflow:hidden;background:#f7f5ec;color:#12161c;font-family:'Chillax',ui-rounded,sans-serif;font-weight:500}
.grano{position:absolute;inset:0;opacity:.5;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .12 0 0 0 0 .11 0 0 0 0 .16 0 0 0 .1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.cab{position:absolute;left:72px;right:72px;top:236px;display:flex;align-items:center;justify-content:space-between}
.marca{display:flex;align-items:center;gap:18px;font-weight:600;font-size:40px;letter-spacing:-.02em}
.marca img{width:68px;height:68px;border-radius:17px}
.chip{padding:12px 26px;border-radius:999px;background:var(--c);font-size:28px;font-weight:600;white-space:nowrap}
.cuerpo{position:absolute;left:72px;right:72px;top:356px;bottom:290px;display:flex;flex-direction:column;gap:44px}
.cuerpo.centro{justify-content:center;gap:52px}
.cuerpo.centro h1{font-size:104px}
.cuerpo.centro .texto{font-size:46px}
.paso{display:inline-grid;place-items:center;width:84px;height:84px;margin-bottom:22px;border-radius:50%;background:#f7d21a;font-weight:600;font-size:46px}
h1{margin:0;font-weight:600;font-size:84px;line-height:1.03;letter-spacing:-.03em;text-wrap:balance}
h1.largo{font-size:72px}
.texto{margin:26px 0 0;font-size:42px;line-height:1.32;color:#272c32;text-wrap:pretty}
.panel{position:relative;flex:1;min-height:0;border-radius:60px;background:var(--c);overflow:hidden}
.movil{position:absolute;left:50%;top:60px;width:630px;translate:-50% 0;rotate:-2deg;border:14px solid #2b2f36;border-radius:72px;overflow:hidden;background:#f7f5ec;box-shadow:0 40px 70px -34px rgba(18,22,28,.5)}
.movil.abajo{top:auto;bottom:-40px;rotate:2deg}
.movil img{display:block;width:100%}
.cifras{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.cifra{padding:44px 40px;border-radius:44px;background:#fcfbf6;box-shadow:inset 0 0 0 2px #ddd9c8}
.cifra:first-child{grid-column:1/-1;background:var(--c);box-shadow:none}
.cifra b{display:block;font-weight:600;font-size:190px;line-height:1;letter-spacing:-.03em}
.cifra:not(:first-child) b{font-size:160px}
.cifra b span{padding:0 .06em;background:linear-gradient(transparent 58%,#f7d21a 58% 90%,transparent 90%)}
.cifra:first-child b span{background:none}
.cifra small{display:block;margin-top:14px;font-size:44px;line-height:1.2;color:#272c32}
.nota{margin:0;padding:40px 44px;border-radius:40px;background:#fcfbf6;box-shadow:inset 0 0 0 2px #ddd9c8;font-size:42px;line-height:1.32;color:#272c32}
.lista{margin:0;padding:64px 52px;list-style:none;border-radius:56px;background:var(--c);display:grid;gap:44px}
.lista.dos{grid-template-columns:1fr 1fr}
.lista li{position:relative;padding-left:90px;font-size:52px;line-height:1.2;font-weight:600}
.lista li::before{content:"";position:absolute;left:0;top:-4px;width:62px;height:62px;border-radius:50%;background:#12161c url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5.5 12.5l4.2 4.2L18.5 8'/%3E%3C/svg%3E") center/66% no-repeat}
.duda{flex:1;display:flex;flex-direction:column;justify-content:center;gap:48px}
.duda h1{font-size:108px}
.resp{padding:60px 56px;border-radius:56px;background:var(--c);font-size:56px;line-height:1.3;font-weight:500;text-wrap:pretty}
.cta{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:40px;padding:0 20px;border-radius:60px;background:var(--c)}
.cta img{width:220px;height:220px;border-radius:54px;box-shadow:0 30px 60px -30px rgba(18,22,28,.5)}
.cta h1{font-size:104px}
.cta .texto{margin:0;max-width:760px}
.url{padding:26px 54px;border-radius:999px;background:#12161c;color:#fcfbf6;font-weight:600;font-size:60px;letter-spacing:-.02em}
.bio{font-size:38px;font-weight:600}
.portada{position:absolute;inset:0;background:var(--c);display:grid;place-items:center}
.disco{width:560px;height:560px;border-radius:50%;background:#fcfbf6;display:grid;place-items:center;box-shadow:0 40px 80px -40px rgba(18,22,28,.45)}
.disco svg{width:300px;height:300px}
.disco span{font-weight:600;font-size:280px;line-height:1;letter-spacing:-.04em}
.tarjeta h1{position:absolute;left:72px;right:72px;bottom:1486px;text-align:center;font-size:92px}
.tarjeta .pie{position:absolute;left:72px;right:72px;top:1500px;margin:0;text-align:center;font-size:48px;font-weight:600;line-height:1.25}
body.post{height:1350px}
.post .cab{top:60px}
.post .cuerpo{top:168px;bottom:64px;gap:36px}
.post h1{font-size:78px} .post h1.largo{font-size:66px}
.post .texto{margin-top:20px;font-size:38px}
.post .paso{width:72px;height:72px;margin-bottom:16px;font-size:40px}
.post .cuerpo.centro{gap:38px} .post .cuerpo.centro h1{font-size:92px} .post .cuerpo.centro .texto{font-size:40px}
.post .cifras{gap:22px} .post .cifra{padding:28px 36px;border-radius:40px} .post .cifra b{font-size:148px} .post .cifra:not(:first-child) b{font-size:122px} .post .cifra small{margin-top:8px;font-size:38px}
.post .nota{padding:28px 36px;font-size:35px}
.post .lista{padding:52px 48px;gap:36px} .post .lista li{padding-left:82px;font-size:46px} .post .lista li::before{width:56px;height:56px}
.post .duda{gap:40px} .post .duda h1{font-size:96px} .post .resp{padding:48px;font-size:48px}
.post .cta{gap:30px} .post .cta img{width:180px;height:180px;border-radius:44px} .post .cta h1{font-size:92px} .post .url{padding:22px 48px;font-size:54px}
.tapa{position:absolute;inset:0;overflow:hidden;background:var(--c)}
.tapa .chip{background:#12161c;color:#fcfbf6}
.tapa .titular{position:absolute;left:72px;right:72px;top:184px}
.tapa h1{font-size:150px;line-height:.98;letter-spacing:-.04em}
.tapa .texto{max-width:860px;margin-top:30px;font-size:46px;font-weight:600;color:#12161c}
.tapa .movil{top:742px;width:540px;rotate:-3deg}
.tapa .sello{position:absolute;left:72px;right:72px;bottom:72px;height:440px;border-radius:60px;background:#fcfbf6;display:grid;place-content:center;text-align:center;box-shadow:0 40px 80px -40px rgba(18,22,28,.45)}
.tapa .sello b{font-weight:600;font-size:250px;line-height:1;letter-spacing:-.04em}
.tapa .sello small{font-weight:600;font-size:54px}
`

function cuerpo(h) {
  const titulo = `<div>${h.paso ? `<div class="paso">${h.paso}</div>` : ''}<h1 class="${h.titulo.length > 34 ? 'largo' : ''}">${h.titulo}</h1>${h.texto && h.tipo !== 'duda' && h.tipo !== 'cta' ? `<p class="texto">${h.texto}</p>` : ''}</div>`
  if (h.tipo === 'pantalla') return `${titulo}<div class="panel"><div class="movil${h.foco === 'abajo' ? ' abajo' : ''}"><img src="${captura(h.captura)}" alt=""></div></div>`
  if (h.tipo === 'cifras') return `${titulo}<div class="cifras">${h.cifras.map(([v, l]) => `<div class="cifra"><b><span>${v}</span></b><small>${l}</small></div>`).join('')}</div><p class="nota">${h.nota}</p>`
  if (h.tipo === 'lista') return `${titulo}<ul class="lista${h.dos ? ' dos' : ''}">${h.puntos.map(p => `<li>${p}</li>`).join('')}</ul>`
  if (h.tipo === 'duda') return `<div class="duda"><h1>${h.titulo}</h1><div class="resp">${h.texto}</div></div>`
  return `<div class="cta"><img src="${LOGO}" alt=""><h1>${h.titulo}</h1><p class="texto">${h.texto}</p><div class="url">babymatch.app</div><div class="bio">Link in bio</div></div>`
}
// La letra de la web (Chillax), leída una vez de donde la carga la web y metida dentro de cada página.
async function letra() {
  const css = await (await fetch('https://api.fontshare.com/v2/css?f[]=chillax@500,600,700&display=swap')).text()
  let out = ''
  for (const m of css.matchAll(/@font-face\s*\{[^}]*?url\('([^']+\.woff2)'\)[^}]*?font-weight:\s*(\d+)/g)) {
    const datos = Buffer.from(await (await fetch('https:' + m[1])).arrayBuffer()).toString('base64')
    out += `@font-face{font-family:'Chillax';font-weight:${m[2]};font-style:normal;src:url(data:font/woff2;base64,${datos}) format('woff2')}`
  }
  if (!out) throw new Error('no se ha podido leer la letra Chillax de Fontshare')
  return out
}
const LETRA = await letra()
const pagina = (d, dentro, clase = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${LETRA}${CSS}</style></head><body class="${clase}" style="--c:${COLOR[d.color]}"><div class="grano"></div>${dentro}</body></html>`
const marca = `<div class="marca"><img src="${LOGO}" alt="">BabyMatch</div>`
const hoja = (d, h, chip, clase) => pagina(d, `<div class="cab">${marca}<div class="chip">${chip}</div></div><div class="cuerpo${h.tipo === 'cifras' || h.tipo === 'lista' ? ' centro' : ''}">${cuerpo(h)}</div>`, clase)
const historia = (d, h, i) => hoja(d, h, `${d.etiqueta} · ${i + 1}/${d.historias.length}`)
// En una publicación la tapa es la primera imagen, así que sus páginas se cuentan desde la 2.
const hojaPost = (d, h, i) => hoja(d, h, `${d.etiqueta} · ${i + 2}/${d.historias.length + 1}`, 'post')
const tapa = (d) => pagina(d, `<div class="tapa"><div class="cab">${marca}<div class="chip">Swipe →</div></div><div class="titular"><h1>${d.tapa.titulo}</h1><p class="texto">${d.tapa.texto}</p></div>${d.tapa.sello ? `<div class="sello"><b>${d.tapa.sello[0]}</b><small>${d.tapa.sello[1]}</small></div>` : `<div class="movil"><img src="${captura(d.tapa.captura)}" alt=""></div>`}</div>`, 'post')
const portada = (d) => pagina(d, `<div class="portada"><div class="disco">${ICONOS[d.icono]}</div></div>`)
// La tarjeta es una historia más, con el dibujo de la portada justo en el centro: la web de Instagram solo deja
// elegir la portada de un destacado entre sus historias y la recorta por el centro. El título y el pie quedan
// fuera de ese recorte. Abre el destacado (00.png) o, si `final`, lo cierra (la última).
const tarjeta = (d) => pagina(d, `<div class="portada tarjeta"><h1>${d.tarjeta.titulo}</h1><div class="disco">${ICONOS[d.icono]}</div><p class="pie">${d.tarjeta.pie}</p></div>`)

const solo = process.argv[2]
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars'] })
const page = await browser.newPage()
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 })
async function pinta(html, destino) {
  await page.setContent(html, { waitUntil: 'load', timeout: 60000 })
  await page.evaluate(() => document.fonts.ready)
  writeFileSync(destino, await page.screenshot({ type: 'png' }))
}
const guion = []
for (const [n, d] of DESTACADOS.entries()) {
  if (solo && solo !== d.clave) continue
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 })
  const dir = join(OUT, `${n + 1}-${d.clave}`)
  mkdirSync(dir, { recursive: true })
  for (const [i, h] of d.historias.entries()) await pinta(historia(d, h, i), join(dir, `${String(i + 1).padStart(2, '0')}.png`))
  await pinta(portada(d), join(dir, 'portada.png'))
  await pinta(tarjeta(d), join(dir, `${String(d.tarjeta.final ? d.historias.length + 1 : 0).padStart(2, '0')}.png`))
  guion.push(`## ${n + 1}. ${d.nombre} (${d.historias.length} historias)\n\n${d.historias.map((h, i) => `${i + 1}. **${h.titulo}** ${h.texto || ''}${h.puntos ? ' ' + h.puntos.join(' · ') : ''}${h.cifras ? ' ' + h.cifras.map(c => c.join(' ')).join(' · ') + '. ' + h.nota : ''}`).join('\n')}`)
  console.log(`${d.nombre}: ${d.historias.length} historias y la portada → ${dir.replace(RAIZ + '/', '')}`)
}
const pies = []
for (const [n, d] of FIJADAS.entries()) {
  if (solo && solo !== 'fijadas' && solo !== d.clave) continue
  await page.setViewport({ width: 1080, height: 1350, deviceScaleFactor: 1 })
  const dir = join(OUT, 'fijadas', `${n + 1}-${d.clave}`)
  mkdirSync(dir, { recursive: true })
  await pinta(tapa(d), join(dir, '01.png'))
  for (const [i, h] of d.historias.entries()) await pinta(hojaPost(d, h, i), join(dir, `${String(i + 2).padStart(2, '0')}.png`))
  pies.push(`## ${n + 1}. ${d.nombre} (${d.historias.length + 1} imágenes)\n\n${d.pie}`)
  console.log(`${d.nombre}: ${d.historias.length + 1} imágenes → ${dir.replace(RAIZ + '/', '')}`)
}
await browser.close()
if (pies.length === FIJADAS.length) writeFileSync(join(OUT, 'fijadas', 'textos.md'), `# Las tres publicaciones fijadas\n\nEl texto que acompaña a cada carrusel. En el perfil van en este orden, de izquierda a derecha.\n\n${pies.join('\n\n')}\n`)
if (!solo) writeFileSync(join(OUT, 'textos.md'), `# Los destacados de Instagram\n\nEl nombre de cada destacado es el del título. Cómo se publican y se crean: social/instagram/LEEME.md.\n\n${guion.join('\n\n')}\n`)
