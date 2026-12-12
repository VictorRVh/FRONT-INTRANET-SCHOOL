# AGENTS.md — CRAMERFRONT

Proyecto frontend React + TypeScript + Tailwind (Spec-Driven Development con GitHub Spec-Kit).

## Memoria obligatoria (leer antes de trabajar)

1. **Constitución**: `.specify/memory/constitution.md` — reglas inamovibles (contrato API verificado del backend Laravel, Bearer Token, componentes atómicos, diseño monochrome en implementación, seguridad).
2. **Protocolo UX SDD**: `.specify/memory/ux-spec-protocol.md` — obligatorio al redactar specs de módulos/pantallas/UX: 5 secciones exactas, sin colores ni medidas ni código visual en fase de spec.
3. **Handoff backend**: `.specify/memory/backend-handoff.md` — convención de respuestas, recursos activos, manejo de errores (401/403/404/409/422/429), orden sugerido de iteraciones y discrepancias verificadas vs código.
4. **Convenciones de trabajo frontend**: `.specify/memory/frontend-conventions.md` — breadcrumbs obligatorios, trabajo estructurado, reutilización de componentes y menos código.
5. **Ritmo visual y composición**: `.specify/memory/design-rhythm.md` — escala tipográfica IBM Plex (12/14/16/20/24), mini unit 8px y espaciado ∈ {8,16,24,32,48,64}px, tips de composición (ritmo, respiración, jerarquía, flujo, asimetría), movimiento (un solo eje, 200ms ease-out, sin overshoot) y checklist de entrega.
6. **Filosofía tipográfica IBM Plex**: `.specify/memory/typography.md` — tracking, flush left, leading, puntuación, case, rags/orphans/widows, alineación, longitudes de línea, headlines, jerarquía título/subtítulo e indicador activo del sidebar (barra 2px + fondo leve).
7. **Imágenes y fotografía IBM**: `.specify/memory/imagery.md` — perspectiva (nivel de ojos / aérea), composición en cuadrícula 2x con un solo punto focal, relaciones de aspecto {16:9, 4:3, 3:2, 2:1, 1:1}, iluminación natural, profundidad de campo nítida, sin efectos/artificios, evitar cliché; checklist de entrega de imágenes.
8. **Grises Adobe Spectrum 2 (solo light)**: `.specify/memory/grays.md` — escala oficial `gray-25…gray-1000` con hex y contraste, reglas de uso (25/50/75 = capas de fondo; 100/200/300 = bordes y progresiones de bajo contraste; 800/900 = texto y bordes activos), contraste (texto ≥ 4.5:1 → mínimo `gray-600`; activos no-texto ≥ 3:1 → mínimo `gray-500`), tokens `@theme` como alias de la escala y mapeo histórico `zinc-* → gray-*`.

## Flujo

`constitution` → `spec` → `plan` → `tasks` → `implement` → verificar.
Artefactos en `.specify/specs/NNN-nombre/{spec.md, plan.md, tasks.md}`.

Comandos Spec-Kit disponibles en `.opencode/commands/` (`speckit.specify`, `speckit.plan`, `speckit.tasks`, `speckit.implement`, …).

## Verificación

- `npx tsc -b` — typecheck
- `npm run lint` — oxlint
- `npm run build` — build de producción

## Backend

- Ruta: `C:\wamp64\www\CRAMERBACK\BACK-INTRANET-SCHOOL` (Laravel 13, API en `http://localhost:8000/api`).
- **Prohibido** tocar el backend salvo archivos explícitamente aprobados por el usuario.
- Contrato de respuestas: `{ success, message, data }`, todas las rutas `POST`, auth `Authorization: Bearer`.
