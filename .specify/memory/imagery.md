# Imágenes y fotografía (IBM Design Guidance)

> Memoria de diseño. Aplica a toda imagen, foto o ilustración que entre a CRAMERFRONT. Complementa `constitution.md`, `design-rhythm.md` y `typography.md`; no las sustituye.
> Fuente: guía oficial IBM Design Language — *Imagery* (perspectiva, composición, relación de aspecto, iluminación, profundidad de campo, efectos y filtros, cliché).
> **Estado actual:** el producto aún no usa fotografías (solo `favicon.svg`). Estos principios son obligatorios desde la primera imagen que entre: avatares, estados vacíos, login, cabeceras de PDF, imágenes de módulos, `og-image`.

## 1. Perspectiva [IMPORTANTE]

- **Nivel de ojos (default):** la cámara es IBM — a la altura de los ojos: auténtico, cara a cara, justo, natural y veraz. Dar un paso atrás para capturar el contexto y mostrar un panorama más amplio.
- **Aérea:** uso menos frecuente; ofrece las cosas desde otra perspectiva y comunica ojo sobre consecuencias e impacto **a escala**.
- **Prohibido:** perspectivas forzadas que intenten agregar interés a temas poco interesantes; nada por debajo de la altura de los ojos ni ángulos inusuales sin justificación.

## 2. Composición [IMPORTANTE]

- **Encuadre en la cuadrícula 2x:** las divisiones de dos (horizontal o vertical) crean zonas para los sujetos → composiciones dinámicas, momentos en el tiempo. Es la misma grilla de 8px del sistema.
- **Un punto focal claro**, alineado a la grilla 2x. El centro del punto focal se **llena** (nada de atraer la atención hacia un centro vacío).
- **Prohibido:** puntos focales en conflicto y ausencia de alineación clara con una grilla.

## 3. Relación de aspecto [IMPORTANTE]

- Recortar solo en relaciones comunes: **16:9 · 4:3 · 3:2 · 2:1 · 1:1** (a menos que el formato pida otra cosa).
- Son las relaciones que trabajan con la base 2x Grid y crean ritmo visual interno en todo el sistema (UI, señalización, PDFs).
- En CSS: `aspect-video` (16:9), `aspect-[4/3]`, `aspect-[3/2]`, `aspect-[2/1]`, `aspect-square` (1:1). Prohibido recorte libre sin ratio.

## 4. Iluminación

- **Luz natural** siempre que sea posible (o técnicas que la simulen). La representación sincera del sujeto es primordial: no se puede fabricar una realidad mejor que la realidad misma.
- **Prohibido:** fotos brillantes o "hora dorada", lavados de color y colorización (grading).
- El sistema es monochrome-first en la **UI**; la fotografía se queda en su color natural — sin duotone ni tintes de marca.

## 5. Profundidad de campo

- **Todo bien enfocado.** El enfoque nítido refuerza interés profundo en el contexto y el detalle: todo se presenta uniformemente.
- **Prohibido:** imágenes con enfoque suave o desenfoques demasiado rápidos.

## 6. Efectos y filtros

- **Nada artificial:** somos una organización basada en hechos; nos comunicamos con claridad y la imagen también debe comunicarla. Sin hipérbole ni giros estilísticos excesivos.
- **Prohibido:** reflejos añadidos o elementos claramente montados en Photoshop; color o superposiciones de imágenes sobre la foto.
- **Vínculo con motion:** sin GIFs decorativos; cualquier imagen/video animado es un loop de estado continuo que respeta `prefers-reduced-motion` (misma regla que el `Spinner`).

## 7. Cliché, metáforas y rumores

- La gente responde tanto a lo que **no** ve como a lo que ve: usar imágenes para **expandir ideas**, no para redoblar lo ya entendido.
- **Tangibilidad sobre abstracción:** evitar clichés que representen vagamente un concepto sin retratar el mundo real en acción; evitar imágenes poco realistas y comunes.
- Si la imagen podría pertenecer a cualquier otra organización, falta un punto de vista propio (tema, estilo o uso intencionado y único de CRAMER).

## 8. Cómo se aplica en CRAMERFRONT

- **Dónde aplica:** avatares, ilustraciones de `EmptyState`, pantalla de login, cabeceras de PDF (`credentialsPdf`, `credencialesPdf`), imágenes de módulos/placeholder, favicon y `og-image`.
- Las imágenes se componen en la **grilla de 8px** y con las **relaciones de aspecto del catálogo** (§3); usar `object-cover` con ratio fijo, nunca recorte arbitrario.
- **Texto sobre imagen:** el texto sigue `typography.md`; la imagen no lleva texto ni slogans impresos dentro de ella.
- La imagen respeta el mismo ritmo que el resto: bloques con relación de aspecto fija, separaciones ∈ {8,16,24,32,48,64}px.

## 9. Checklist antes de entregar

- [ ] ¿Perspectiva a la altura de los ojos, o aérea con justificación de escala?
- [ ] ¿Un solo punto focal, alineado a la cuadrícula 2x y sin centros vacíos?
- [ ] ¿Relación de aspecto ∈ {16:9, 4:3, 3:2, 2:1, 1:1}?
- [ ] ¿Luz natural, sin "hora dorada", lavados ni grading de color?
- [ ] ¿Enfoque nítido en toda la imagen?
- [ ] ¿Sin efectos, filtros, superposiciones ni artificios añadidos?
- [ ] ¿Es concreta (mundo real en acción) y no cliché genérico de stock?
- [ ] ¿Si es animada, es un loop de estado que respeta `prefers-reduced-motion`?
