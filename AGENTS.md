# AGENTS.md — CRAMERFRONT

Proyecto frontend React + TypeScript + Tailwind (Spec-Driven Development con GitHub Spec-Kit).

## Memoria obligatoria (leer antes de trabajar)

1. **Constitución**: `.specify/memory/constitution.md` — reglas inamovibles (contrato API verificado del backend Laravel, Bearer Token, componentes atómicos, diseño monochrome en implementación, seguridad).
2. **Protocolo UX SDD**: `.specify/memory/ux-spec-protocol.md` — obligatorio al redactar specs de módulos/pantallas/UX: 5 secciones exactas, sin colores ni medidas ni código visual en fase de spec.
3. **Handoff backend**: `.specify/memory/backend-handoff.md` — convención de respuestas, recursos activos, manejo de errores (401/403/404/409/422/429), orden sugerido de iteraciones y discrepancias verificadas vs código.
4. **Convenciones de trabajo frontend**: `.specify/memory/frontend-conventions.md` — breadcrumbs obligatorios, trabajo estructurado, reutilización de componentes y menos código.
5. **Ritmo visual, grilla y composición**: `.specify/memory/design-rhythm.md` — escala IBM Plex, mini unit y espaciados, **grilla Tailwind de 12 columnas y proporciones simples [IMPORTANTE]**, secuencia vertical común, lectura `max-w-prose`, cifras tabulares, asimetría, movimiento y checklist. Prohibido CSS/layout arbitrario por vista: fuentes únicas en componentes compartidos.
6. **Filosofía tipográfica IBM Plex**: `.specify/memory/typography.md` — tracking, flush left, leading, puntuación, case, rags/orphans/widows, alineación, longitudes de línea, headlines, jerarquía título/subtítulo e indicador activo del sidebar (barra 2px + fondo leve).
7. **Imágenes y fotografía IBM**: `.specify/memory/imagery.md` — perspectiva (nivel de ojos / aérea), composición en cuadrícula 2x con un solo punto focal, relaciones de aspecto {16:9, 4:3, 3:2, 2:1, 1:1}, iluminación natural, profundidad de campo nítida, sin efectos/artificios, evitar cliché; checklist de entrega de imágenes.
8. **Grises Adobe Spectrum 2 (solo light)**: `.specify/memory/grays.md` — escala oficial `gray-25…gray-1000` con hex y contraste, reglas de uso (25/50/75 = capas de fondo; 100/200/300 = bordes y progresiones de bajo contraste; 800/900 = texto y bordes activos), contraste (texto ≥ 4.5:1 → mínimo `gray-600`; activos no-texto ≥ 3:1 → mínimo `gray-500`), tokens `@theme` como alias de la escala y mapeo histórico `zinc-* → gray-*`.
9. **Documentos formales y PDF**: `.specify/memory/formal-documents.md` — obligatoria solo al redactar/maquetar contratos, políticas, consentimientos e instrumentos institucionales: redacción peruana, A4, grilla asimétrica, tipografía, líneas, firmas indivisibles y citas verificadas. **No aplica a web, React ni Tailwind.**

## Flujo

Arquitectura funcional rectora: `.specify/specs/004-arquitectura-intranet-cramer/EMAE.md` (EBR Perú, primaria/secundaria; leer antes de especificar o modificar procesos).

`constitution` + `EMAE` → `spec` → `plan` → `tasks` → `implement` → verificar.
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
