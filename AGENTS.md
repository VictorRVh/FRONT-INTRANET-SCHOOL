# AGENTS.md — CRAMERFRONT

Proyecto frontend React + TypeScript + Tailwind (Spec-Driven Development con GitHub Spec-Kit).

## Memoria obligatoria (leer antes de trabajar)

1. **Constitución**: `.specify/memory/constitution.md` — reglas inamovibles (contrato API verificado del backend Laravel, Bearer Token, componentes atómicos, diseño monochrome en implementación, seguridad).
2. **Protocolo UX SDD**: `.specify/memory/ux-spec-protocol.md` — obligatorio al redactar specs de módulos/pantallas/UX: 5 secciones exactas, sin colores ni medidas ni código visual en fase de spec.
3. **Handoff backend**: `.specify/memory/backend-handoff.md` — convención de respuestas, recursos activos, manejo de errores (401/403/404/409/422/429), orden sugerido de iteraciones y discrepancias verificadas vs código.
4. **Convenciones de trabajo frontend**: `.specify/memory/frontend-conventions.md` — breadcrumbs obligatorios, trabajo estructurado, reutilización de componentes y menos código.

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
