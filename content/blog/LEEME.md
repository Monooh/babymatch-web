# El blog de BabyMatch

**Desde el 27-12-2026 el blog es solo en inglés americano**, para quien espera un bebé en Estados Unidos. Cada artículo
es un archivo Markdown en `content/blog/en/`, y el nombre del archivo es su dirección:
`en/vintage-boy-names-coming-back.md` se publica en `babymatch.app/en/blog/vintage-boy-names-coming-back`.

Los artículos en español, francés, alemán, italiano y portugués, y los ingleses que hablaban de España, están guardados en
`content/blog/archive/`. No se publican: sus direcciones llevan al artículo inglés que les corresponde o al índice.

Para qué sirve: que quien busca un dato sobre nombres, o cómo elegir uno, encuentre la respuesta aquí y pruebe la app.
Cada artículo responde a **una** pregunta, con la respuesta en el primer párrafo.

## Formato

```markdown
---
title: Vintage boy names that are coming back
description: De 90 a 165 caracteres. Lo que se lee en Google bajo el título: el dato, no una promesa.
date: 2027-01-11
kind: dato
hero: 13,355 | baby boys were named Theodore in the U.S. in 2025
video: https://www.youtube.com/shorts/XXXXXXXXXXX
---

**The first paragraph is bold from start to end and is the summary: the whole answer in 20 words or more, with the figure.**

::key
- Two to five sentences that make sense on their own.
- Each one with its figure, if it has one.

Normal paragraphs. One idea each, and each one names what it is about ("Theodore", not "this name").

**A bold line right before a chart or a table is its title**

::bars [Theodore](/en/names/theodore) = 13,355 | [Henry](/en/names/henry) = 12,020

^ Source: Social Security Administration, births in 2025. Chart: BabyMatch.

## A section title that is the question or its answer

::stats 13,355 = Theodores born in 2025 | No. 4 = its rank among boys

- Lists with a dash.

1. Or numbered, for steps and rankings.

> **Heads up.** A box for the detail nobody should skip.

::ssa Theodore, Henry, Arthur

## Frequently asked questions about vintage boy names

### A question the way a reader would ask it?

Its answer, 12 words or more, that makes sense on its own.

### Another question?

Another answer.
```

### La cabecera

- `kind`: `dato` (una cifra sobre nombres), `guia` (cómo hacer algo) o `comparativa` (opciones frente a frente). Se
  escribe así, en español: es un ajuste y no se ve.
- `date`: el día en que se publica, hora de Nueva York. Con una fecha futura, el artículo espera al despliegue de ese
  día: el sitio se vuelve a construir solo cada mañana, y también cada vez que se sube un artículo.
- `updated`: opcional, cuando se corrige algo después. Se enseña en la página.
- `hero`: la portada del artículo. Una cifra de 9 caracteres como mucho, una barra y de 12 a 80 caracteres que digan
  qué cuenta. En una guía o una comparativa vale un número de pasos o de opciones. De ella sale también la imagen que se
  ve al compartir el artículo (`scripts/blog-covers.mjs`, al construir el sitio).
- `video`: opcional, la dirección del vídeo de YouTube que cuenta lo mismo, cuando ya es público.

### Lo que da forma al artículo

Cada artículo lleva, como mínimo, su portada (`hero`), el cuadro de lo esencial (`::key`) y, si es de datos, un gráfico
(`::bars`) o unas cifras en grande (`::stats`).

- `::key` y debajo de dos a cinco líneas con guion: el cuadro verde, justo después del resumen.
- `::stats cifra = qué cuenta | …`: de dos a cuatro cifras en grande. La cifra, 12 caracteres como mucho; el texto, de
  6 a 60.
- `::bars etiqueta = cifra | …`: un gráfico de barras, de 2 a 15 filas. Una sola medida por gráfico.
- `^ texto`: la letra pequeña del gráfico o de la tabla de justo encima: la fuente.
- `> **Etiqueta.** texto`: un recuadro aparte.
- `::ssa Nombre, Nombre` pinta una tabla con las cifras de Estados Unidos de esos nombres, leídas de
  `data/stats/en.json`. Así las cifras de la tabla no se copian a mano.
- Los nombres enlazados salen además al final, en una fila de fichas.
- Enlaces: a esta web, `/en/…` sin el dominio (`[Lucy](/en/names/lucy)`, `[the app](/en/app)`); fuera, la dirección
  completa con `https://`.
- Sin HTML, sin `#` de primer nivel, y `###` solo para las preguntas del final.
- La última sección son las preguntas, y su título empieza por «Frequently asked questions» y dice de qué son.

## Reglas

- **Inglés americano, para una madre o un padre de Estados Unidos**: color, favorite, mom, last name, soccer; fechas
  «January 11, 2027»; cifras `13,355` y `6.8`; precios en dólares. Natural y con contracciones, como lo escribiría una
  revista de allí, no traducido.
- **Los nombres, los de allí**: los que se ponen en Estados Unidos. No se escribe de cómo se llaman en España.
- **Las cifras, de la Social Security Administration** (`data/stats/en.json`; los ficheros por año, en
  `data/stats/cache/en-names.zip` si está bajado). Son nacimientos con solicitud de tarjeta de la Seguridad Social, por
  nombre exacto: se dice «babies named Theodore in 2025», sin sumar grafías ni redondear al alza.
- **Nada inventado**: ni cifras, ni citas, ni opiniones de expertos, ni datos de otras apps que no se hayan leído en su
  propia web ese día. En una comparativa se pone la fecha en que se comprobó.
- **No reírse de un nombre** ni de quien lo lleva.
- **La app, una vez y al final**, como la continuación natural del dato. Lo que se puede decir de ella: se abre en el
  navegador sin instalar nada, se empieza gratis y sin registro, cada uno desliza en su móvil y solo se ven los nombres
  que gustan a los dos. No está en las tiendas de apps. Tiene más de 9.500 nombres (no «más de 10.000»).
- Entre 500 y 1.000 palabras para un dato; una guía o una comparativa pueden ser más largas.
- **Uno por semana**, los lunes. Cada artículo cuenta un tema entero y compara sus nombres entre sí: tiene que dar algo
  que no esté ya en la ficha de cada nombre. Por qué: `docs/medicion.md`.
- Un artículo no repite otro: antes de escribir, mirar los títulos que ya hay en `content/blog/en/`.

## Antes de subirlo

```bash
npm run blog:check
```

Tiene que decir que todos los artículos están bien. Rechaza también euros y ortografía británica. Comprueba lo mismo que
la web al construirse: si aquí falla, el despliegue fallaría y no se publicaría nada.
