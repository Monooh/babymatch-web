# Los destacados de Instagram

Los destacados del perfil `@babymatch.app` hacen de páginas de entrada: quien llega desde un vídeo ve ahí cómo va la
app, la ronda final, el precio, los nombres y las dudas. Cada destacado es una tanda de historias.
**Desde el 27-12-2026 son en inglés americano y en dólares.** Las imágenes en español siguen en `salida/`; las nuevas
están en `salida/en/`.

| Destacado | Color | Historias | Tarjeta de portada |
|---|---|---|---|
| How it works | verde | 7 + la tarjeta al final | corazón |
| Final round | azul | la tarjeta + 5 | copa |
| Price | amarillo | la tarjeta + 4 | $ |
| Names | lila | la tarjeta + 5 | Aa |
| Questions | rosa | la tarjeta + 6 | ? |

En el perfil tienen que quedar en ese orden, de izquierda a derecha.

## Hacer las imágenes

```bash
node social/instagram/capturar.mjs
```

Saca las pantallas de la app publicada (con datos inventados que no llegan al servidor) a `capturas/`.

```bash
node social/instagram/hacer.mjs
```

Dibuja las historias en `salida/en/<n>-<clave>/`: `01.png`, `02.png`… en orden, `00.png` (la tarjeta que abre el
destacado; en «How it works» es la última, `08.png`, y lo cierra) y `portada.png`. Con una clave (`hacer.mjs price`) rehace
solo ese. El precio, el límite diario y el número de nombres están arriba del archivo (`PRECIO`, `LANZAMIENTO`, `LIKES`, `SUPERS`,
`NOMBRES`): si cambian en la app, se cambian ahí y se rehace.

Las dos carpetas (`capturas/` y `salida/`) no se suben al repositorio.

## Publicar las historias

Instagram en el ordenador no deja subir historias. Se hace en Meta Business Suite, en «Crear historia»:

- En «Compartir en» se deja solo `babymatch.app` (Instagram). La página de Facebook se desmarca.
- Se suben las imágenes de la tanda en orden, con la tarjeta donde le toca.
- **Compartir ahora** las publica una detrás de otra y respeta el orden.
- **Programar** les pone a todas la misma hora y entonces el orden no está garantizado. Después de programar hay que
  ir a Contenido → Historias → Programadas y reprogramar cada una con un minuto más que la anterior (20:00 la tarjeta,
  20:01 la primera, 20:02 la segunda…). La lista no se actualiza sola al cambiar una: se recarga la página para
  comprobarlo, y antes de cambiar cada una se mira en el panel de la derecha cuál es.
- Una historia programada se puede adelantar: en Programadas, clic en la historia → «…» → «Compartir ahora». Se hace
  de una en una y en el orden en que tienen que verse, mirando antes en el panel cuál es.
- El enlace tocable a `babymatch.app` dentro de una historia no se puede poner desde el ordenador. Las historias dicen
  «Link in bio».

## Crear el destacado

En la web de Instagram no se puede: su lista de historias para destacar sale vacía. Se hace en Meta Business Suite:
Contenido → Historias → «Historias destacadas de Instagram» → «Nuevo». Ahí salen las historias activas y también las
que ya han caducado, así que un destacado se puede crear días después de publicar sus historias.

Business Suite tiene que estar abierto con el perfil de Facebook que tiene el negocio BabyMatch. Si Chrome está con
otro perfil, el enlace del negocio dice «Este contenido no está disponible»: no se cambia de cuenta, se le pide a Bruno.

1. Se marcan las historias de la tanda, con su tarjeta. Cada miniatura lleva la fecha en que se publicó.
2. Título: el nombre de la tabla de arriba.
3. «Editar portada» → se elige la tarjeta (el círculo blanco con el dibujo) → «Guardar portada». La portada solo se
   puede elegir entre las historias del destacado, por eso existe la tarjeta: su dibujo cae justo en el recorte.
4. «Crear historia destacada», y se comprueba en `instagram.com/babymatch.app`.

Dentro del destacado las historias salen por orden de publicación, no por el orden en que se marcan.

En el perfil queda primero el último destacado al que se le ha añadido una historia; recién creados, el más nuevo.
Para subir uno al primer puesto no basta con volver a guardar su portada: se le quita una historia, se guarda, se le
vuelve a añadir (sigue en «Todas las historias», con su fecha) y se guarda otra vez. Para cambiar una historia de un destacado que ya existe, se
publica la nueva y se edita el destacado (clic en su círculo en Business Suite): se marca la nueva y se desmarca la
vieja.

Cambiar solo el **nombre** sí se puede en la web de Instagram: abrir el destacado → ⋯ → «Editar» → nombre → «Siguiente» →
«Siguiente» → «Listo». La lista de historias sale vacía, pero al guardar no se pierde ninguna ni cambian la portada ni el
orden (hecho con los cinco el 27-12-2026: ya se llaman como en la tabla; por dentro las historias siguen en español).

## Las tres publicaciones fijadas

Son la primera fila de la cuadrícula del perfil y cuentan lo mismo que los destacados a quien mira el feed y no los
abre: «What is BabyMatch?» (verde), «How to use it» (azul) y «How much is it?» (amarillo), en ese orden de izquierda a
derecha.

```bash
node social/instagram/hacer.mjs fijadas
```

Dibuja los tres carruseles en `salida/en/fijadas/<n>-<clave>/`, a 1080 × 1350 (4:5), y el texto de cada uno en
`salida/en/fijadas/textos.md`. La `01.png` es la tapa: lo que se ve en la cuadrícula, que la recorta a 3:4 por el centro.
Reutilizan las historias de los destacados, así que al cambiar un precio o un paso allí cambian también aquí.

Se publican en la web de Instagram (Crear → Publicación), de la 3 a la 1, eligiendo el recorte 4:5 en el primer
paso: por defecto las recorta en cuadrado. Fijarlas solo se puede desde la app del móvil (⋯ → «Fijar en tu perfil»):
ni la web ni Meta Business Suite tienen la opción. La última que se fija queda la primera, así que también se fijan
de la 3 a la 1.

## Lo que no se hace

- No se borra ninguna historia ni ningún destacado sin que Bruno lo diga.
- No se publica nada en la página de Facebook desde aquí.
- Lo que dicen las historias tiene que estar en la app: mismo precio, mismo límite, mismas pantallas.
