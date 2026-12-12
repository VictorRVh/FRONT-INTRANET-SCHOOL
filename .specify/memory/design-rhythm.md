# Ritmo visual y composición (IBM Design Guidance)

> Memoria de diseño. Aplica a toda vista de CRAMERFRONT. Complementa `constitution.md` y `frontend-conventions.md`; no las sustituye.
> Fuentes: IBM type scale, 2x Grid / mini unit, Tips & techniques (composition), Motion guidance.

## 1. Escala tipográfica IBM Plex [IMPORTANTE]

- **Pasos permitidos:** `12 · 14 · 16 · 20 · 24 · 28 · 32 …` px (0.75 · 0.875 · 1 · 1.125 · 1.25 · 1.75 · 2 rem). Prohibido cualquier tamaño fuera de escala (10px, 11px, 13px…).
- **Line heights armónicos:** 12→16, 14→20, 16→24, 20→28, 24→32 (los defaults de Tailwind ya cumplen: `text-xs leading-4`, `text-sm leading-5`, `text-base leading-6`, `text-xl leading-7`).
- **Uso por nivel:**
  - `12/16` — datos de tabla, captions, etiquetas, badges, metadatos.
  - `14/20` — cuerpo, descripciones, controles.
  - `16/24` — títulos de sección, títulos de modal.
  - `20/28` — títulos de página (`PageHeader`).
  - `24/32` — títulos grandes (login, estados).
- **Jerarquía por peso y color, no solo por tamaño:** principal `gray-900` + peso 500/600; secundario `gray-600` + peso 400. Nunca igualar todos los elementos al mismo peso.

## 2. Mini unit 8px y ritmo espacial [IMPORTANTE]

- El **mini unit de 8px** es la base de la grilla de producto y web. Toda dimensión de chrome (alturas, anchos) se alinea a múltiplos de 8: controles `h-8` (32), navbar `h-14` (56), sidebar `w-56` (224) / retráctil `w-16` (64).
- **Todo espaciado estructural** (gaps entre elementos, márgenes entre bloques, padding de bloques y contenedores) ∈ **{8, 16, 24, 32, 48, 64}px** = Tailwind `{2, 4, 6, 8, 12, 16}`.

| px | 8 | 16 | 24 | 32 | 48 | 64 |
|---|---|---|---|---|---|---|
| Tailwind | `2` | `4` | `6` | `8` | `12` | `16` |

- **Prohibido:** `gap/p/m-1,3,5,7` (4/12/20/28px), `py-1.5` (6), `py-2.5` (10), `px-3` (12), `px-3.5` (14), `p-5` (20), `gap-0.5` (2) en elementos.
- **Catálogo de tamaños (sizing scale):** iconos `12 · 16 · 20 · 24` (de 11→12; de 13/14/15/17/18→16); cajas `size-8` (32), `size-10` (40), `size-14` (56); badges `h-6` (24); controles `h-8` (32).
- **Excepciones justificadas (documentadas):**
  - **Apilados tipográficos** (título+subtítulo, etiqueta de ítem): el ritmo lo aporta el *line-height* (unidad baseline); gaps de 0–4px permitidos.
  - **Inset de texto de controles:** `px-2` (8) o `px-4` (16), según densidad del control.
  - **Offsets ópticos** de subrayado/ornamento (`underline-offset-*`): se afinan a ojo, no forman parte del ritmo espacial.

## 3. Tips y técnicas de composición [IMPORTANTE]

### Make and break patterns — ritmo estructural
- Repetir unidades lógicas (misma cabecera, misma grilla, misma jerarquía, mismas medidas) impulsa consistencia y calidad; la variación expresiva se usa solo donde el contenido lo pide.
- **Ritmo estructural:** el *2x Grid* (8px) es el andamiaje; lo que no está en la página también cuenta. Filas, cabeceras y bloques repiten alturas para que el ritmo emerja.
- **Escala de tamaños:** catálogo cerrado (ver §2) en vez de valores arbitrarios.
- **Ritmo editorial:** bloques de contenido con la misma naturaleza reciben la misma estructura (mismas dimensiones, tamaños de tipo y alineaciones); alternar unidades rompe la monotonía y marca secciones.

### Let it breathe — respiración
- Nada de elementos amontonados: el aire visual es pausa donde descansa el ojo y define prioridades.
- Entre bloques: mínimo `16px`; entre secciones: `24–32px`; estados vacíos con aire (`py-12`).
- Evitar bloques blancos apilados sin separación; la proximidad agrupa lo relacionado y la distancia separa lo distinto.

### Guide the eye — jerarquía
- Jerarquía tipográfica explícita (20 > 16 > 14 > 12) para que la entrada visual sea obvia; sin ella todo pesa igual y el diseño queda plano.
- Un punto focal por vista; el resto se ordena por tamaño, peso, posición y contraste.

### Compositional flow — flujo del ojo
- Planear el recorrido del ojo: foco principal (contenido/tabla) → acciones (derecha) → metadatos (secundarios).
- Layouts asimétricos logran más movimiento que la simetría perfecta: `PageHeader` título a la izquierda / acciones a la derecha; contenido alineado a la izquierda.

### Master asymmetry — asimetría controlada
- Desafiar la simetría perfecta (menos interesante) manteniendo el balance: grillas asimétricas, alineación estricta, contraposición de espacio positivo y negativo.
- Nunca centrar por defecto; centrar solo estados vacíos y autenticación.

## 4. Movimiento (Motion) [IMPORTANTE]

Guía IBM de animación aplicada al sistema. Tokens de motion del proyecto: **duración `200ms`**, **easing `ease-out`** (`cubic-bezier(0, 0, 0.2, 1)`), **un solo eje**.

- **Atención / Foco:** el movimiento captura y transfiere la atención; mantener un punto focal. El sidebar se retrae para **devolver el foco al contenido** (mayor superficie de trabajo), no para lucirse.
- **Traducción de un solo eje:** traslaciones horizontales únicas y eficientes (`width`, `left`, `padding-left`). Prohibido mover en varios ejes a la vez, escalados gratuitos o cámaras dinámicas (transmiten caos).
- **Claridad visual:** composiciones densas (sidebar, tablas, matrices) admiten motion **sutil y textural**; las composiciones simples admiten animación más expresiva. Inversa complejidad-diseño ↔ complejidad-animación.
- **Detalle:** siluetas limpias en todo momento; animar propiedades de layout coherentes, sin crossfadear opacidad sobre formas ni distorsionar contornos.
- **Consistencia:** misma dirección (horizontal), misma duración (`200ms`) y misma curva (`ease-out`) en todo el sistema. Toda animación futura reutiliza estos tokens; elecciones sistemáticas crean sensación de razón y propósito.
- **Precisión:** decisiva, eficiente y alineada a la grilla — el sidebar pasa de `224px` (28u) a `64px` (8u), “snap” a los múltiplos de 8, sin sobresaltos.
- **Ritmo:** animación **secuencial** A↔B con estados claros (expandido ↔ contraído); nada ocurre a la vez; pausa entre transiciones.
- **Fluidez:** ≥ 24 fps → transiciones CSS de `200ms` (60fps). Respetar `prefers-reduced-motion` (regla global ya presente en `styles/index.css`).
- **Estructura:** secuencial (estado → estado con inicio y fin claros), sin loops decorativos. **Excepción — loaders:** los indicadores de carga (`Spinner`/`PageLoader`) sí usan loop continuo, justificado porque transmiten una sola idea («cargando»): rotación lineal constante en un solo eje, monocromo, sin aderezos. Nunca loops decorativos en contenido.
- **Tipo:** el texto **no se anima ni se distorsiona** (integridad de IBM Plex); aparece/desaparece de forma precisa al cambiar de estado.
- **Physicality:** masa sin rebote — desaceleración natural (`ease-out`); prohibido el *overshoot* cartunesco.

## 5. Cómo se aplica en CRAMERFRONT

- **Fuentes únicas:** el ritmo se aplica en los componentes de `src/components/ui` y `src/components/layout`; una vez cambiados, todas las vistas quedan equilibradas (uniformidad obligatoria).
- **Tablas:** cuerpo y cabecera a `12/16`, filas `py-2`, badges `h-6`, acciones con `gap-2`.
- **Formularios:** campos con `gap-2` etiqueta→control, pilas de campos `gap-4`, inset `px-4`.
- **Modales:** overlay `p-4`, panel `p-6`, footer `mt-6`, cierre `size-8`.
- **Toolbars/filtros:** `gap-2` entre controles (misma fila que el título).
- **Bloques y tarjetas:** padding `p-4`/`p-6`, separación entre tarjetas `gap-4`.
- **Sidebar colapsable (motion):** toggle en la navbar; `224px ↔ 64px` en grilla de 8px; solo iconos con `title` al pasar el cursor; transición **sincronizada** de `200ms ease-out` en `aside` (`width`), `navbar` (`left`) y `main` (`padding-left`) — una sola traslación horizontal coherente. Persistencia en `localStorage` (`cramer_sidebar_collapsed`). En móvil el drawer sigue completo (las clases de retracción van prefijadas con `lg:`).
- **Loader reutilizable (`Spinner` + `PageLoader`):** fallback de Suspense para rutas lazy. `Spinner` con catálogo `sm`=16 / `md`=24 / `lg`=32; `PageLoader` = `Spinner` `lg` + etiqueta `12/16` gray-600, `gap-4`, centrado en `min-h-[50vh]`. Loop de estado: rotación lineal constante en un solo eje, monocromo, sin aderezos; con `prefers-reduced-motion` queda estático (regla global en `styles/index.css`).
- **Cambios de estructura prohibidos:** este principio solo ajusta escala, ritmo y motion (tipografía, gaps, paddings, tamaños, transiciones); no reordena DOM, ni cambia flujos, ni añade/quita elementos (salvo el control de colapso del sidebar, feature explícita).

## 6. Checklist antes de entregar

- [ ] ¿Todo tamaño de texto está en la escala IBM (12/14/16/20/24…)?
- [ ] ¿Todo gap/margin/padding estructural ∈ {8,16,24,32,48,64}px?
- [ ] ¿Los controles usan alturas del catálogo (32px) y badges 24px?
- [ ] ¿Iconos en {12,16,20,24}?
- [ ] ¿Hay respiración entre bloques (≥16px) y jerarquía tipográfica visible?
- [ ] ¿Las unidades estructurales se repiten entre vistas hermanas?
- [ ] ¿El movimiento usa un solo eje, 200ms ease-out y sin overshoot? (los loops quedan reservados a loaders de estado continuo)
- [ ] ¿Se respetó la estructura existente (solo ritmo, escala y motion, sin reordenar)?
