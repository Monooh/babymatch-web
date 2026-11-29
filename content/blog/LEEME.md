# El blog de BabyMatch

Cada artículo es un archivo Markdown en `content/blog/es/`. El nombre del archivo es su dirección:
`nombres-de-abuela-que-ya-no-se-ponen.md` se publica en `babymatch.app/es/blog/nombres-de-abuela-que-ya-no-se-ponen`.
De momento solo hay blog en español: las cifras son de España.

Para qué sirve: que quien busca un dato sobre nombres, o cómo elegir uno, encuentre la respuesta aquí y pruebe la app.
Cada artículo responde a **una** pregunta, con la respuesta en el primer párrafo.

## Formato

```markdown
---
title: Enzo, Leo, Vega y Alma: los nombres más jóvenes de España
description: De 90 a 165 caracteres. Lo que se lee en Google bajo el título: el dato, no una promesa.
date: 2026-11-29
kind: dato
video: https://www.youtube.com/shorts/XXXXXXXXXXX
---

**El primer párrafo va entero en negrita y es el resumen: la respuesta completa en 20 palabras o más, con la cifra.**

Párrafos normales. Un párrafo, una idea, y cada uno nombra de qué habla («Enzo», no «este nombre»).

## Un título de sección que sea la pregunta o su respuesta

- Listas con guion.

1. O numeradas, para pasos y clasificaciones.

**Una línea en negrita justo antes de una tabla es su título**

| Nombre | Personas |
|---|---:|
| [Enzo](/es/nombres/enzo) | 23.691 |

::ine Enzo, Leo, Vega, Alma

## Preguntas frecuentes

### ¿Una pregunta tal como la haría el lector?

Su respuesta, de 12 palabras o más, que se entienda sola.

### ¿Otra pregunta?

Otra respuesta.
```

- `kind`: `dato` (una cifra sobre nombres), `guia` (cómo hacer algo) o `comparativa` (opciones frente a frente).
- `date`: el día en que se publica. Con una fecha futura, el artículo espera al despliegue de ese día.
- `updated`: opcional, cuando se corrige algo después.
- `video`: opcional, la dirección del vídeo de YouTube que cuenta el mismo dato, cuando ya es público.
- `::ine` pinta una tabla con las cifras del INE de esos nombres (personas, edad media, nacidos desde 2010), leídas del
  fichero del estudio. Así las cifras de la tabla no se copian a mano. Si un nombre existe en los dos sexos:
  `::ine Trinidad (mujer), Cruz (hombre)`. Solo están los nombres con 1.000 personas o más.
- Enlaces: a esta web, `/es/…` sin el dominio (`[Lucía](/es/nombres/lucia)`, `[la app](/es/app)`); fuera, la dirección
  completa con `https://`.
- Sin HTML, sin `#` de primer nivel, y `###` solo para las preguntas del final.

## Reglas

- **Las cifras, del fichero.** Salen de `public/datos/nombres-ine/` (INE, residentes a 1 de enero de 2025) y se copian
  tal cual, sin redondear al alza. Son personas que viven en España nacidas en esos años, no nacimientos registrados:
  se dice «nacidos desde 2020», no «bebés inscritos en 2024».
- **Nada inventado**: ni cifras, ni citas, ni opiniones de expertos, ni datos de otras apps que no se hayan leído en su
  propia web ese día. En una comparativa se pone la fecha en que se comprobó.
- **No reírse de un nombre** ni de quien lo lleva. Un nombre puede ser «de abuela»; no «feo».
- **La app, una vez y al final**, como la continuación natural del dato. Lo que se puede decir de ella: se abre en el
  navegador sin instalar nada, se empieza gratis y sin registro, cada uno desliza en su móvil y solo se ven los nombres
  que gustan a los dos. No está en las tiendas de apps.
- **Español de España**, frases cortas, sin relleno de inicio («En el mundo de los nombres…») ni de cierre.
- Entre 300 y 700 palabras para un dato; una guía o una comparativa pueden ser más largas.
- Un artículo no repite otro: antes de escribir, mirar los títulos que ya hay en esta carpeta.

## Antes de subirlo

```bash
npm run blog:check
```

Tiene que decir que todos los artículos están bien. Comprueba lo mismo que comprueba la web al construirse: si aquí
falla, el despliegue fallaría y no se publicaría nada.
