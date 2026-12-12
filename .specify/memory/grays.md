# Grises — Sistema Adobe Spectrum 2 (solo tema light)

> **Alcance del usuario (2026-12-11):** se aplica únicamente el **tema light**; el tema oscuro queda fuera de alcance.
> **Fuentes oficiales:** [foundations/color/grays](https://spectrum.adobe.com/foundations/color/grays) (reglas de uso) y `adobe/spectrum-tokens-studio-data` → `src/tokens-studio/spectrum2-colors/colorTheme/palette/light.json` (valores exactos, verificados 2026-12-11).
> **Implementación:** `src/styles/index.css` → `@theme` publica la escala `--color-gray-25 … --color-gray-1000`; los tokens semánticos (`canvas`, `surface`, `surface-soft`, `ink`, `ink-strong`, `muted`, `line`, `line-soft`) son **alias** (`var(--color-gray-…)`): cambiar un gris cambia todo el sistema.

## 1. Escala oficial (13 pasos)

| Paso | Hex | Contraste vs gray-25 | Uso principal |
|---|---|---|---|
| gray-25 | `#ffffff` | 1.00:1 | fondo de página por defecto |
| gray-50 | `#f8f8f8` | 1.06:1 | capa de fondo sutil |
| gray-75 | `#f3f3f3` | 1.11:1 | capa de fondo |
| gray-100 | `#e9e9e9` | 1.21:1 | borde sutil / relleno de componente |
| gray-200 | `#e1e1e1` | 1.31:1 | borde decorativo / avisos |
| gray-300 | `#dadada` | 1.40:1 | borde de campo |
| gray-400 | `#c6c6c6` | 1.71:1 | progresiones (reservado) |
| gray-500 | `#8f8f8f` | 3.24:1 | **no-texto:** iconos, bordes de control, foco |
| gray-600 | `#717171` | 4.88:1 | **texto secundario** (mínimo AA) |
| gray-700 | `#505050` | 8.06:1 | texto normal / etiquetas / hover |
| gray-800 | `#292929` | 14.6:1 | texto fuerte |
| gray-900 | `#131313` | 18.6:1 | texto primario, CTA oscuro, bordes activos |
| gray-1000 | `#000000` | 21:1 | negro puro (reservado) |

## 2. Reglas de uso (Spectrum)

- **25 / 50 / 75 → capas de fondo.** `gray-25` es el fondo por defecto de la aplicación.
- **100 / 200 / 300 → progresiones de componente y bordes de bajo contraste** (rellenos de estado activo/hover, bordes de tarjetas y divisores internos). Esto garantiza que los componentes sean siempre visibles.
- **800 / 900 → texto y bordes de mayor contraste** (estado activo, valor de campo, CTA oscuro).
- **400 / 500 → objetos no-texto** (iconos, bordes de control, indicadores de foco).
- **600 / 700 → texto secundario y normal.**

## 3. Accesibilidad (WCAG 2.2 AA)

- **Texto ≥ 4.5:1** → el paso más claro permitido para texto es **`gray-600` (4.88:1)**.
- **Componentes activos no-texto ≥ 3:1** → el paso más claro permitido es **`gray-500` (3.24:1)**.
- `gray-500` **nunca** para texto funcional; textos terciarios visibles (timestamps, subtítulos, `—`) también llegan a `gray-600`.
- Exentos: elementos deshabilitados, decorativos y logotipos.

## 4. Mapeo histórico `zinc-* → gray-*` (aplicado 2026-12-11)

Reordenamiento **por rol** (no paso a paso): los pasos re-escalados evitan caer en `gray-500` (3.24:1) y romper el AA.

| zinc (Tailwind) | gray (Spectrum) | Motivo |
|---|---|---|
| zinc-50 | gray-50 | capa de fondo |
| zinc-100 | gray-100 | relleno de componente |
| zinc-200 | gray-200 | borde |
| zinc-300 | gray-300 | borde de campo |
| zinc-400 | **gray-500** | no-texto (2.6 → 3.24:1, cumple 3:1) |
| zinc-500 | **gray-600** | texto secundario (`#71717a → #717171`, cumple 4.5:1) |
| zinc-600 | gray-700 | etiquetas / hover |
| zinc-700 | gray-700 | texto |
| zinc-800 | gray-800 | texto fuerte |
| zinc-900 | gray-900 | texto primario / CTA |
| `border-black/5` | `border-gray-100` | borde sutil |
| `border-black/10` | `border-gray-200` | borde de aviso |
| hex `#18181b` (indicador activo) | `#131313` | barra activa = `gray-900` |

## 5. Excepciones (fuera de la escala)

- **Scrims/overlays** (`bg-black/20`, `bg-black/40`) y **sombras** (`rgba(0,0,0,α)`, tintes `rgba(19,19,19,α)`): alfa de negro puro; no forman parte de la escala de grises.
- **Impresión** (`@media print`): lienzo `gray-25` vía `var(--color-canvas)`.

## 6. Checklist de entrega

- [ ] Fondo en `gray-25/50/75`; relleno de componente en `gray-100/200`; borde en `gray-100/200/300`.
- [ ] Texto funcional ≥ `gray-600` (4.5:1); texto primario `gray-900`.
- [ ] Iconos, bordes de control y foco ≥ `gray-500` (3:1); estados activos en `gray-800/900`.
- [ ] Cero clases `zinc-*` y cero `border-black/*` en `src/` (scrims y sombras exceptuados).
- [ ] Sin hex sueltos fuera de la escala en `src/` (los que haya coinciden con un paso oficial).
- [ ] Tokens `@theme` referenciados con `var(--color-gray-…)` — nunca valores duplicados.
