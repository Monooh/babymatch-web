#!/usr/bin/env node
// Las historias de los destacados de Instagram: las «páginas» que ve quien llega al perfil desde un vídeo.
//   node social/instagram/hacer.mjs            todas
//   node social/instagram/hacer.mjs precio     solo ese destacado
//   node social/instagram/hacer.mjs fijadas    solo las tres publicaciones fijadas (salida/fijadas/)
// Cada destacado es una carpeta de social/instagram/salida/ con sus historias en orden (01.png, 02.png...) y su
// portada (portada.png), a 1080 × 1920, más la tarjeta que hace de portada (00.png, o la última si cierra). Las pantallas son capturas de la app real (capturar.mjs). Los textos dicen lo
// que dicen la web y la app: si cambia el precio o el límite diario, se cambia aquí (PRECIO, LIKES) y se rehacen.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, '..', '..'), OUT = join(AQUI, 'salida')
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PRECIO = '9,99 €', LIKES = 15, SUPERS = 1, NOMBRES = '9.500'
const foto = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`
const captura = (n) => foto(join(AQUI, 'capturas', `${n}.png`))
// public/logo.png guarda un JPEG con ese nombre.
const LOGO = `data:image/jpeg;base64,${readFileSync(join(RAIZ, 'public', 'logo.png')).toString('base64')}`

// Los colores de la web (src/styles/tokens.css), en hex.
const COLOR = { verde: '#c3f3ce', pera: '#f7d21a', azul: '#c6dfef', rosa: '#f9cdd0', lila: '#dcd2f7' }

const CTA = { tipo: 'cta', titulo: 'Probadlo hoy', texto: 'Se abre en el navegador del móvil. Gratis para empezar, sin registro y sin instalar nada.' }

const DESTACADOS = [
  {
    clave: 'como-va', nombre: 'Cómo va', etiqueta: 'Cómo funciona', color: 'verde', icono: 'corazon',
    tarjeta: { titulo: '¡Que encontréis el nombre!', pie: 'babymatch.app', final: true },
    historias: [
      { tipo: 'pantalla', titulo: 'Elegid el nombre de vuestro bebé deslizando', texto: 'Como una app de citas, pero con nombres. Y solo veis los que os gustan a los dos.', captura: 'deslizar' },
      { tipo: 'pantalla', paso: 1, titulo: 'Seis preguntas rápidas', texto: 'Niña, niño o aún no lo sabéis, qué estilo os gusta… Deciden qué nombres veis primero.', captura: 'preguntas' },
      { tipo: 'pantalla', paso: 2, titulo: 'Deslizad', texto: 'Corazón si os gusta, equis si no. Cada nombre lleva su significado y su origen.', captura: 'deslizar', foco: 'abajo' },
      { tipo: 'pantalla', paso: 3, titulo: 'Invita a tu pareja', texto: 'Le mandas un enlace por WhatsApp. Cada uno desliza en su móvil, cuando quiera.', captura: 'invitar' },
      { tipo: 'pantalla', paso: 4, titulo: '¡Match!', texto: 'Cuando un nombre os gusta a los dos, aparece en los dos móviles. Lo que descartáis no lo ve el otro.', captura: 'match' },
      { tipo: 'pantalla', paso: 5, titulo: 'Vuestra lista', texto: 'Solo los nombres en los que coincidís. De ahí sale el nombre.', captura: 'coincidencias' },
      CTA,
    ],
  },
  {
    clave: 'ronda-final', nombre: 'Ronda final', etiqueta: 'La ronda final', color: 'azul', icono: 'copa',
    tarjeta: { titulo: 'La ronda final', pie: 'Cómo quedaros con un solo nombre' },
    historias: [
      { tipo: 'pantalla', titulo: '¿Muchos nombres y ninguno decidido?', texto: 'La ronda final os deja con uno. Son tres pasos.', captura: 'megustan' },
      { tipo: 'pantalla', paso: 1, titulo: 'Duelos', texto: 'De dos en dos. Tocáis el que más os gusta y la lista se ordena sola.', captura: 'duelo' },
      { tipo: 'pantalla', paso: 2, titulo: 'Con vuestros apellidos', texto: 'Veis y oís cada finalista con sus apellidos. Y os avisa si rima o si se repite la letra.', captura: 'finalistas' },
      { tipo: 'pantalla', paso: 3, titulo: 'Que vote la familia', texto: 'Les mandáis un enlace con los finalistas. Votan sin instalar nada y vosotros veis el resultado.', captura: 'votacion' },
      CTA,
    ],
  },
  {
    clave: 'precio', nombre: 'Precio', etiqueta: 'Precio', color: 'pera', icono: 'euro',
    tarjeta: { titulo: 'El precio', pie: 'Qué es gratis y qué se paga' },
    historias: [
      { tipo: 'cifras', titulo: '¿Cuánto cuesta?', texto: 'Empezar es gratis. Sin registro, sin instalar nada y sin anuncios.', cifras: [['0 €', 'para empezar'], [String(LIKES), '«me gusta» al día'], [String(SUPERS), 'superlike al día']], nota: 'Decir que no a un nombre nunca tiene límite. Y al día siguiente vuelves a tener los ' + LIKES + '.' },
      { tipo: 'lista', titulo: 'Premium: ' + PRECIO, texto: 'Un solo pago. No es una suscripción.', puntos: ['«Me gusta» sin límite', 'Superlikes sin límite', 'Vale para los dos: paga uno y lo tenéis tú y tu pareja', 'Pago seguro con Stripe'] },
      { tipo: 'pantalla', titulo: 'Solo si queréis seguir hoy', texto: 'Premium aparece cuando gastáis los «me gusta» del día. Si no, mañana seguís gratis.', captura: 'premium', foco: 'abajo' },
      CTA,
    ],
  },
  {
    clave: 'nombres', nombre: 'Nombres', etiqueta: 'Los nombres', color: 'lila', icono: 'letras',
    tarjeta: { titulo: 'Los nombres', pie: 'Cuántos hay y cómo buscarlos' },
    historias: [
      { tipo: 'pantalla', titulo: `Más de ${NOMBRES} nombres`, texto: 'De niña, de niño y unisex. Cada uno con su significado y su origen.', captura: 'deslizar' },
      { tipo: 'pantalla', titulo: 'Filtros', texto: 'Por origen, por estilo, por letra, cortos o largos, muy puestos o raros.', captura: 'filtros' },
      { tipo: 'pantalla', titulo: 'Listas por tema', texto: 'Nombres populares, poco comunes, cortos, de la naturaleza… Abres una y deslizas solo esos.', captura: 'listas' },
      { tipo: 'pantalla', titulo: 'Con las cifras del INE', texto: 'En la ficha de cada nombre: cuánta gente lo lleva en España, qué edad media tiene y dónde hay más.', captura: 'ficha-cifras' },
      { tipo: 'lista', titulo: 'En seis idiomas', texto: 'El significado de cada nombre está escrito en cada uno.', puntos: ['Español', 'Inglés', 'Francés', 'Alemán', 'Italiano', 'Portugués'], dos: true },
      CTA,
    ],
  },
  {
    clave: 'dudas', nombre: 'Dudas', etiqueta: 'Dudas', color: 'rosa', icono: 'duda',
    tarjeta: { titulo: 'Dudas', pie: 'Respuestas rápidas' },
    historias: [
      { tipo: 'duda', titulo: '¿Hay que instalar algo?', texto: 'No. BabyMatch es una web: se abre en el navegador del móvil o del ordenador. No está en las tiendas de apps.' },
      { tipo: 'duda', titulo: '¿Hay que registrarse?', texto: 'Para empezar, no. Si quieres guardar tu lista y abrirla en otro móvil, creas una cuenta con tu correo y un código. Sin contraseña.' },
      { tipo: 'duda', titulo: '¿Mi pareja ve lo que descarto?', texto: 'No. Cada uno desliza por su cuenta y solo veis los nombres que os gustan a los dos.' },
      { tipo: 'duda', titulo: '¿Y si aún no sabemos si es niño o niña?', texto: 'Podéis deslizar nombres de niña y de niño a la vez, o filtrar por uno cuando lo sepáis.' },
      { tipo: 'duda', titulo: '¿Dónde se guardan mis nombres?', texto: 'En tu navegador y en una copia en nuestro servidor, para que no los pierdas. Puedes borrarlo todo desde el menú de la app.' },
      { ...CTA, titulo: '¿Otra duda?', texto: 'Escríbenos por mensaje aquí, en Instagram. O probadlo: es gratis para empezar.' },
    ],
  },
]

// Las tres publicaciones fijadas: la primera fila de la cuadrícula del perfil. Son carruseles de 1080 × 1350 y
// cuentan lo mismo que los destacados, para quien mira el feed y no los abre. La tapa es lo que se ve en la
// cuadrícula, que la recorta a 3:4 por el centro: el título va en grande y lejos de los bordes.
const PASOS = DESTACADOS[0].historias, PRECIOS = DESTACADOS[2].historias, DUDAS = DESTACADOS[4].historias
const FIJADAS = [
  {
    clave: 'que-es', nombre: '¿Qué es BabyMatch?', etiqueta: 'Qué es', color: 'verde',
    tapa: { titulo: '¿Qué es BabyMatch?', texto: 'El nombre de vuestro bebé, deslizando', captura: 'deslizar' },
    historias: [
      { tipo: 'pantalla', titulo: 'Nombres, de uno en uno', texto: 'Corazón si os gusta, equis si no. Cada nombre lleva su significado y su origen.', captura: 'deslizar', foco: 'abajo' },
      { tipo: 'pantalla', titulo: 'Cada uno en su móvil', texto: 'Invitas a tu pareja con un enlace y desliza cuando quiera. Lo que descartáis no lo ve el otro.', captura: 'invitar' },
      { tipo: 'pantalla', titulo: 'Solo veis las coincidencias', texto: 'Cuando un nombre os gusta a los dos, hay match. De esa lista sale el nombre.', captura: 'match' },
      { tipo: 'lista', titulo: 'Lo que lleva dentro', puntos: [`Más de ${NOMBRES} nombres`, 'Significado y origen de cada uno', 'Las cifras del INE de cada nombre', 'En seis idiomas'] },
      CTA,
    ],
    pie: 'BabyMatch es una web para elegir el nombre de vuestro bebé entre los dos. Cada uno desliza nombres en su móvil y solo veis los que os gustan a los dos.\n\nSe abre en el navegador, sin instalar nada, y es gratis para empezar 👉 babymatch.app (el enlace está en el perfil).\n\n#nombresdebebe #nombresbonitos #embarazo #futurospapas',
  },
  {
    clave: 'como-se-usa', nombre: 'Cómo se usa', etiqueta: 'Cómo se usa', color: 'azul',
    tapa: { titulo: 'Cómo<br>se usa', texto: 'Cinco pasos, del primer nombre al definitivo', captura: 'preguntas' },
    historias: [
      PASOS[1], PASOS[2], PASOS[3],
      { ...PASOS[5], paso: 4 },
      { tipo: 'pantalla', paso: 5, titulo: 'La ronda final', texto: 'Duelos de dos en dos, los finalistas con vuestros apellidos y el voto de la familia. Os quedáis con uno.', captura: 'duelo' },
      CTA,
    ],
    pie: 'Del primer nombre al definitivo en cinco pasos: respondéis seis preguntas, deslizáis, invitas a tu pareja, veis en cuáles coincidís y la ronda final os deja con uno.\n\nGratis para empezar en babymatch.app (el enlace está en el perfil).\n\n#nombresdebebe #elegirnombre #embarazo #futurospapas',
  },
  {
    clave: 'cuanto-cuesta', nombre: '¿Cuánto cuesta?', etiqueta: 'Precio', color: 'pera',
    tapa: { titulo: '¿Cuánto cuesta?', texto: 'Empezar es gratis. Y hay un Premium de un solo pago.', sello: ['0 €', 'para empezar'] },
    historias: [PRECIOS[0], PRECIOS[1], DUDAS[0], DUDAS[1], CTA],
    pie: `Empezar es gratis: sin registro, sin instalar nada y sin anuncios. Tenéis ${LIKES} «me gusta» y ${SUPERS} superlike al día, y decir que no a un nombre nunca tiene límite.\n\nSi queréis seguir sin límite, Premium cuesta ${PRECIO} una sola vez (no es una suscripción) y vale para los dos.\n\nbabymatch.app (el enlace está en el perfil).\n\n#nombresdebebe #embarazo #futurospapas`,
  },
]

const ICONOS = {
  corazon: '<svg viewBox="0 0 100 100"><path d="M50 84 C10 58 14 22 38 22 C46 22 50 28 50 32 C50 28 54 22 62 22 C86 22 90 58 50 84 Z" fill="#12161c"/></svg>',
  copa: '<svg viewBox="0 0 100 100"><path d="M30 18h40v22a20 20 0 0 1-40 0z" fill="#12161c"/><path d="M30 24H16c0 16 6 24 18 26M70 24h14c0 16-6 24-18 26" fill="none" stroke="#12161c" stroke-width="7" stroke-linecap="round"/><rect x="45" y="58" width="10" height="14" fill="#12161c"/><rect x="32" y="72" width="36" height="10" rx="5" fill="#12161c"/></svg>',
  euro: '<span>€</span>', letras: '<span>Aa</span>', duda: '<span>?</span>',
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
  return `<div class="cta"><img src="${LOGO}" alt=""><h1>${h.titulo}</h1><p class="texto">${h.texto}</p><div class="url">babymatch.app</div><div class="bio">El enlace está en el perfil</div></div>`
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
const pagina = (d, dentro, clase = '') => `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${LETRA}${CSS}</style></head><body class="${clase}" style="--c:${COLOR[d.color]}"><div class="grano"></div>${dentro}</body></html>`
const marca = `<div class="marca"><img src="${LOGO}" alt="">BabyMatch</div>`
const hoja = (d, h, chip, clase) => pagina(d, `<div class="cab">${marca}<div class="chip">${chip}</div></div><div class="cuerpo${h.tipo === 'cifras' || h.tipo === 'lista' ? ' centro' : ''}">${cuerpo(h)}</div>`, clase)
const historia = (d, h, i) => hoja(d, h, `${d.etiqueta} · ${i + 1}/${d.historias.length}`)
// En una publicación la tapa es la primera imagen, así que sus páginas se cuentan desde la 2.
const hojaPost = (d, h, i) => hoja(d, h, `${d.etiqueta} · ${i + 2}/${d.historias.length + 1}`, 'post')
const tapa = (d) => pagina(d, `<div class="tapa"><div class="cab">${marca}<div class="chip">Desliza →</div></div><div class="titular"><h1>${d.tapa.titulo}</h1><p class="texto">${d.tapa.texto}</p></div>${d.tapa.sello ? `<div class="sello"><b>${d.tapa.sello[0]}</b><small>${d.tapa.sello[1]}</small></div>` : `<div class="movil"><img src="${captura(d.tapa.captura)}" alt=""></div>`}</div>`, 'post')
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
