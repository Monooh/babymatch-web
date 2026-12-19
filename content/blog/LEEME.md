# El blog de BabyMatch

Cada artículo es un archivo Markdown. El original se escribe en español, en `content/blog/es/`, y se traduce a los
otros cinco idiomas del sitio: `content/blog/en/`, `fr/`, `de/`, `it/` y `pt/`. El nombre del archivo es su dirección:
`es/nombres-de-abuela-que-ya-casi-no-se-ponen.md` se publica en `babymatch.app/es/blog/nombres-de-abuela-que-ya-casi-no-se-ponen`.

Para qué sirve: que quien busca un dato sobre nombres, o cómo elegir uno, encuentre la respuesta aquí y pruebe la app.
Cada artículo responde a **una** pregunta, con la respuesta en el primer párrafo.

## Formato

```markdown
---
title: Enzo, Leo, Vega y Alma: los nombres más jóvenes de España
description: De 90 a 165 caracteres. Lo que se lee en Google bajo el título: el dato, no una promesa.
date: 2026-11-29
kind: dato
hero: 6,8 | años de media tienen quienes se llaman Enzo en España
video: https://www.youtube.com/shorts/XXXXXXXXXXX
---

**El primer párrafo va entero en negrita y es el resumen: la respuesta completa en 20 palabras o más, con la cifra.**

::key
- Lo esencial en dos a cinco frases que se entiendan solas.
- Cada una con su cifra, si la tiene.

Párrafos normales. Un párrafo, una idea, y cada uno nombra de qué habla («Enzo», no «este nombre»).

**Una línea en negrita justo antes de un gráfico o de una tabla es su título**

::bars [Enzo](/es/nombres/enzo) = 6,8 | [Leo](/es/nombres/leo) = 7,2 | [Vega](/es/nombres/vega) = 7,6

^ Fuente: INE, residentes a 1 de enero de 2025. Elaboración: BabyMatch.

## Un título de sección que sea la pregunta o su respuesta

::stats 23.691 = Enzos viven en España | 22.480 = han nacido desde 2010 | 94,9 % = de todos los Enzos

- Listas con guion.

1. O numeradas, para pasos y clasificaciones.

> **Ojo.** Un recuadro para el matiz que no se puede saltar.

| Nombre | Personas |
|---|---:|
| [Enzo](/es/nombres/enzo) | 23.691 |

::ine Enzo, Leo, Vega, Alma

## Preguntas frecuentes sobre los nombres más jóvenes

### ¿Una pregunta tal como la haría el lector?

Su respuesta, de 12 palabras o más, que se entienda sola.

### ¿Otra pregunta?

Otra respuesta.
```

### La cabecera

- `kind`: `dato` (una cifra sobre nombres), `guia` (cómo hacer algo) o `comparativa` (opciones frente a frente).
  Se escribe así, en español, en todos los idiomas.
- `date`: el día en que se publica. Con una fecha futura, el artículo espera al despliegue de ese día: el sitio se
  vuelve a construir solo cada mañana hacia las 6:40, y también cada vez que se sube un artículo.
- `updated`: opcional, cuando se corrige algo después. Se enseña en la página.
- `hero`: la portada del artículo. Una cifra de 9 caracteres como mucho, una barra y de 12 a 80 caracteres que digan
  qué cuenta: `45 | Concepciones nacidas desde 2020, de las 123.055 que viven en España`. Sale en grande arriba del
  artículo y en su tarjeta del índice. En una guía o una comparativa vale un número de pasos o de opciones.
  De ella sale también la imagen que se ve al compartir el artículo (WhatsApp, redes): la dibuja
  `scripts/blog-covers.mjs` al construir el sitio, no hay que hacer nada.
- `video`: opcional, la dirección del vídeo de YouTube que cuenta el mismo dato, cuando ya es público.
- `ref`: solo en las traducciones. El nombre del archivo español que traduce, sin `.md`. Así el sitio sabe que son el
  mismo artículo y enlaza cada idioma con los demás.

### Lo que da forma al artículo

Un artículo no es solo texto. Cada uno lleva, como mínimo, su portada (`hero`), el cuadro de lo esencial (`::key`) y,
si es de datos, un gráfico (`::bars`) o unas cifras en grande (`::stats`).

- `::key` y debajo de dos a cinco líneas con guion: el cuadro verde «Lo esencial», justo después del resumen.
- `::stats cifra = qué cuenta | cifra = qué cuenta`: de dos a cuatro cifras en grande. La cifra, 12 caracteres como
  mucho; el texto, de 6 a 60.
- `::bars etiqueta = cifra | etiqueta = cifra`: un gráfico de barras, de 2 a 15 filas. Cada cifra empieza por el
  número («6,8» o «6,8 años»). La etiqueta puede ser un enlace a la ficha del nombre. Sirve para comparar una misma
  medida entre nombres o entre décadas; no se mezclan medidas distintas en un gráfico.
- `^ texto`: la letra pequeña del gráfico o de la tabla de justo encima: la fuente.
- `> **Etiqueta.** texto`: un recuadro aparte.
- `::ine Nombre, Nombre` pinta una tabla con las cifras del INE de esos nombres (personas, edad media, nacidos desde
  2010), leídas del fichero del estudio. Así las cifras de la tabla no se copian a mano. Si un nombre existe en los
  dos sexos: `::ine Trinidad (mujer), Cruz (hombre)`. Solo están los nombres con 1.000 personas o más. En una
  traducción la línea se deja igual: el sitio traduce la tabla.
- Los nombres enlazados salen además al final, en una fila de fichas. No hay que hacer nada para eso.
- Enlaces: a esta web, `/es/…` sin el dominio (`[Lucía](/es/nombres/lucia)`, `[la app](/es/app)`); fuera, la dirección
  completa con `https://`.
- Sin HTML, sin `#` de primer nivel, y `###` solo para las preguntas del final.
- La última sección son las preguntas, y su título empieza por «Preguntas frecuentes» y dice de qué son.

## Reglas

- **Las cifras, del fichero.** Salen de `public/datos/nombres-ine/` (INE, residentes a 1 de enero de 2025) y se copian
  tal cual, sin redondear al alza. Son personas que viven en España nacidas en esos años, no nacimientos registrados:
  se dice «nacidos desde 2020», no «bebés inscritos en 2024».
- **Nada inventado**: ni cifras, ni citas, ni opiniones de expertos, ni datos de otras apps que no se hayan leído en su
  propia web ese día. En una comparativa se pone la fecha en que se comprobó.
- **No reírse de un nombre** ni de quien lo lleva. Un nombre puede ser «de abuela»; no «feo».
- **La app, una vez y al final**, como la continuación natural del dato. Lo que se puede decir de ella: se abre en el
  navegador sin instalar nada, se empieza gratis y sin registro, cada uno desliza en su móvil y solo se ven los nombres
  que gustan a los dos. No está en las tiendas de apps. Tiene más de 9.500 nombres (no «más de 10.000»).
- **Español de España**, frases cortas, sin relleno de inicio («En el mundo de los nombres…») ni de cierre.
- Entre 500 y 1.000 palabras para un dato; una guía o una comparativa pueden ser más largas.
- **Uno por semana**, los lunes, desde el 19-12-2026 (antes, uno al día). Cada artículo cuenta un tema entero y compara
  sus nombres entre sí: tiene que dar algo que no esté ya en la ficha de cada nombre. Por qué: `docs/medicion.md`.
- Un artículo no repite otro: antes de escribir, mirar los títulos que ya hay en esta carpeta.

## Las traducciones

Cada artículo español tiene su versión en `en/`, `fr/`, `de/`, `it/` y `pt/`. Una traducción:

- Lleva `ref` con el nombre del archivo español, y la misma `date` y el mismo `kind`.
- Tiene su propio nombre de archivo, en su idioma, sin tildes: es lo que se busca en ese idioma.
- Conserva todas las piezas (`::key`, `::stats`, `::bars`, `^`, `>`, tablas, `::ine`) en el mismo sitio.
- Lleva **las mismas cifras**, escritas como se escriben en su idioma: `16,690` y `6.8` en inglés, `16 690` y `6,8`
  en francés, `16.690` y `6,8` en alemán, italiano y portugués.
- Cambia los enlaces a los de su idioma: `/en/names/lucia`, `/fr/prenoms/lucia`, `/de/vornamen/lucia`,
  `/it/nomi/lucia`, `/pt/nomes/lucia`; la app es `/<idioma>/app`. El estudio solo existe en español y se enlaza igual
  en todos: `/es/datos/nombres-ine`.
- Deja los nombres como se escriben en España (Lucía, Concepción) y dice una vez qué es el INE: el instituto de
  estadística de España.
- Titula las preguntas del final como empieza en su idioma: «Frequently asked questions», «Questions fréquentes»,
  «Häufige Fragen», «Domande frequenti», «Perguntas frequentes».
- Usa las palabras de la app en ese idioma (`src/i18n/dict/<idioma>.ts`): cómo llama al «me gusta», al superlike, a
  la invitación, y si trata de tú o de usted. El portugués es el de Brasil, como en el resto de la web.
- No añade ni quita datos. Lo que solo vale para España (un trámite, una costumbre) se dice como de España o se quita.

Si a un artículo le falta una traducción, el sitio se publica igual y ese idioma no lo tiene.

## Antes de subirlo

```bash
npm run blog:check
```

Tiene que decir que todos los artículos están bien, y avisa de los que no están traducidos. Comprueba lo mismo que
comprueba la web al construirse: si aquí falla, el despliegue fallaría y no se publicaría nada.
