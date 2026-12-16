# Filosofía tipográfica IBM Plex

> Memoria de diseño. Complementa `design-rhythm.md` (escala, ritmo espacial, motion) y `frontend-conventions.md`; no las sustituye.
> Fuente: IBM Design Guidance — Typography. Principio rector: *"Good typography often goes unnoticed because it just makes sense"* → **consistencia, jerarquía y alineación**.

## 1. Tracking (espaciado de letra) [IMPORTANTE]

- Plex **no está diseñada para ir apretada**: necesita espacio para respirar dentro de texto y headlines. Es más ligera y más legible cuando se la espacia bien.
- **Prohibido tracking negativo** (letter-spacing < 0) en cualquier texto.
- Tracking positivo solo donde el sistema lo define (wordmark `CRAMER` → `tracking-[0.18em]`, etiquetas `tracking-wide`).
- Por defecto = 0 (cómodo). Apretado = incómodo; exagerado = también incómodo.

## 2. Flush left (alineación a la izquierda) [IMPORTANTE]

- **Estándar IBM:** todo el copy alineado a la izquierda — funcional, moderno, atemporal y el más efectivo en legibilidad.
- ❌ No alinear copy a la derecha · ❌ No centrar (excepción: estados vacíos y login) · ❌ No justificar.
- **Excepción operativa:** montos, cantidades y cifras comparables en tablas se alinean a la derecha con `text-right tabular-nums`; la regla se implementa una sola vez en los componentes de datos.

## 3. Leading (interlínea)

- Nunca ni muy abierto ni muy apretado; se resuelve con la escala de line-heights: `12→16 · 14→20 · 16→24 · 20→28 · 24→32` (ver `design-rhythm.md` §1).

## 4. Puntuación tipográfica

- **Comillas:** usar comillas curvas “ ”, nunca rectas " " (reliquia de máquina de escribir).
- **Apóstrofos y primes:** apóstrofo para posesión/omisión (Harry’s); **prime** para minutos, segundos, pies, pulgadas y grados — IBM Plex los incluye. No usar apóstrofos con números.
- **Em dash (—):** ruptura fuerte de una frase; no sustituir por guion ni en dash.
- **Guion / en dash:** guion para compuestos (`check-in`); en dash para rangos (`1945–1975`).

## 5. Belt and suspenders (mínimo de estilos)

- No acumular estilos para enfatizar: **un solo eje de énfasis por bloque** (peso O contraste O escala), máximo dos estilos en conjunto.

## 6. Case (cajas)

- **Sentence case** por defecto. Title case solo para títulos, nombres de producto y de servicio.
- Evitar ALL CAPS, especialmente en párrafos o texto corrido.

## 7. Rags, orphans & widows

- Longitudes de línea consistentes y borde derecho lo más parejo posible (rag).
- Evitar **viudas** (última palabra sola al final) y **huérfanos** (primera línea sola); ajustar longitudes con el contenido.

## 8. Alignment (alineación de copy)

- Alinear copy con copy **incluso dentro de contenedores**: crea una línea vertical fuerte = legibilidad, organización y claridad.

## 9. Comfortable reading / longitudes de línea

- Líneas cortas y eficientes; no dejar el texto correr borde a borde de un contenedor: **padding derecho extra** para preservar apertura.
- Aplicación: descripciones con `max-w-*`, etiquetas con `truncate`, tablas con columnas acotadas.

## 10. Stacked headlines

- Apilar headlines largos en 2–3 líneas en vez de una sola línea larga: unidad de lectura compacta y evita viudas.

## 11. Titles & subtitles

- Diferenciar título/subtítulo por **peso o contraste**, manteniendo simple; evitar títulos largos.
- Repertorio válido: bold+regular · semibold+light · contraste de color · escala con un solo peso.

## Aplicación en CRAMERFRONT

- **Escala, ritmo y motion:** ver `design-rhythm.md`.
- **Sidebar (decisión de diseño registrada):**
  - Etiquetas en columna *flush-left* (`icono` → `gap-2` → `label`), sentence case, `truncate` para controlar longitud de línea.
  - **Estado activo = indicador estilo Carbon (IBM):** fondo `gray-100` + **barra interior de 2px** (`shadow-[inset_2px_0_0_0_#131313]`) + `font-semibold` — jerarquía por peso **y** contraste (§11), sin bloque sólido negro.
  - **Por qué no el bloque negro:** un cuadrado sólido no comunica jerarquía y, en modo contraído (celda de 48px), queda como un cuadrado opaco seco. La barra + fondo leve muestra "estás aquí" con precisión y funciona igual de bien expandido que contraído (consistencia de estado, §IBM Consistency).
  - El indicador se rige por los tokens de motion (`200ms ease-out`) y respeta `prefers-reduced-motion`.
  - Modo contraído: iconos con `title` para recuperar la etiqueta al pasar el cursor (atención/foco sin invadir el espacio).

## Archivos de fuente y PDF

- La UI autoaloja IBM Plex Sans subset `latin` en pesos 400, 500, 600 y 700; no usar pesos sin su `@font-face` correspondiente para evitar negritas sintéticas.
- Los PDF usan `src/lib/pdfFont.ts`, con TTF regular/bold y caché: IBM Plex Sans para documentos operativos y Source Serif 4 para instrumentos formales, según `.specify/memory/formal-documents.md`. No volver a `helvetica` salvo fallback explícito aprobado.
- Las licencias se distribuyen en `public/fonts/LICENSE.txt` y `public/fonts/LICENSE-source-serif.txt` junto a los archivos.
- El alcance actual es español/subset latin; ampliar cobertura solo por caracteres requeridos por el contenido, no por una restricción geográfica de IP.

## Checklist antes de entregar

- [ ] ¿Tracking por defecto (sin apretar, sin negativo)?
- [ ] ¿Todo el copy flush left, salvo cifras comparables alineadas con la regla común?
- [ ] ¿Interlínea en la escala (12/16, 14/20, 16/24…)?
- [ ] ¿Comillas curvas, em dash correcto, sentence case?
- [ ] ¿Máximo un solo eje de énfasis por bloque?
- [ ] ¿Longitudes de línea controladas (`max-w-prose`/`truncate`) y sin viudas evidentes?
- [ ] ¿Título vs subtítulo diferenciados por peso/contraste, no agregando más tamaños?
