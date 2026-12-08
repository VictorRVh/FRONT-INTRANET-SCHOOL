# Tasks: Shell, Login y Menú Dinámico

**Feature**: `001-shell-login-menu` | **Created**: 2026-12-01

**Input**: Plan from `.specify/specs/001-shell-login-menu/plan.md`

## Format: `[ID] [P?] [Story] Description`

- `[P]` = puede ejecutarse en paralelo con otras tareas marcadas `[P]`
- Historias: US1 Login, US2 Shell responsive, US3 Menú dinámico, US4 Protección de rutas

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Scaffold Vite + React + TS en la raíz (`npm create vite@latest . -- --template react-ts`)
- [x] T002 Instalar dependencias: `tailwindcss @tailwindcss/vite react-router-dom zustand @tanstack/react-query axios @phosphor-icons/react`
- [x] T003 [P] Configurar Tailwind v4 en `src/styles/index.css` (`@import "tailwindcss"`) + `@theme` con tokens monocromos
- [x] T004 [P] Configurar `vite.config.ts` (plugin tailwind, alias `@` → `src`)
- [x] T005 [P] Crear `.env` / `.env.example` con `VITE_API_BASE_URL=http://localhost:8000/api`

## Phase 2: Backend CORS (2 archivos aprobados)

- [x] T006 Crear `config/cors.php` en el backend con `allowed_origins => explode(',', env('CORS_ALLOWED_ORIGINS', ''))`
- [x] T007 Agregar `CORS_ALLOWED_ORIGINS=http://localhost:5173` al `.env` del backend

## Phase 3: Fundamentos (bloqueantes para todas las historias)

- [x] T008 Crear `src/lib/types.ts`: `Envelope<T>`, `Pagination<T>`, `Usuario`, `Menu`, `PermisoMenu`
- [x] T009 Crear `src/lib/http.ts`: instancia axios con `baseURL` desde env, interceptor request (Bearer desde `localStorage`), interceptor response (401 global → logout + redirect, errores de red tipados)
- [x] T010 [P] Crear `src/stores/auth.ts`: Zustand con `token`, `usuario`, `menus`, `setSession`, `clearSession`, selectores `findMenuByRuta` / `firstAllowedRuta` / `visibleRoots` / `childMenus`
- [x] T011 [P] Crear `src/components/ui/Button.tsx` (variantes primary/secondary/ghost, pill, disabled, loading)
- [x] T012 [P] Crear `src/components/ui/Input.tsx` (label, error, type, required)
- [x] T013 [P] Crear `src/components/ui/Card.tsx`
- [x] T014 [P] Crear `src/components/ui/Spinner.tsx`
- [x] T015 [P] Crear `src/components/ui/EmptyState.tsx` (título + descripción corta)
- [x] T016 [P] Crear `src/components/icons/menuIcon.ts` (mapa semilla → Phosphor + fallback)

## Phase 4: User Story 1 - Login (Priority: P1) 🎯 MVP

- [x] T017 [US1] Crear `src/features/auth/api.ts`: `login(email, passwordHash)` y `fetchMe()` con tipos
- [x] T018 [US1] Crear `src/features/auth/LoginPage.tsx`: formulario email + password, manejo de error 401/429/red, botón "Ingresar", copy corto, monocromo
- [x] T019 [US1] Integrar flujo login: éxito → `setSession({token, usuario})` → navegar a `/`
- [x] T020 [US1] Redirigir a `/` si ya hay token válido al montar `/login`

## Phase 5: User Story 2 - Shell responsive (Priority: P1)

- [x] T021 [US2] Crear `src/components/layout/Navbar.tsx`: botón hamburguesa (visible en < lg), marca "CRAMER", `ProfileMenu`
- [x] T022 [US2] Crear `src/components/layout/ProfileMenu.tsx`: desplegable con nombre, email, rol, "Cerrar sesión" (limpia sesión + navega a `/login`)
- [x] T023 [US2] Crear `src/components/layout/Sidebar.tsx`: grupos por `menu_padre_id` (etiqueta de grupo + hijos), `NavLink` por hijo, ícono desde mapa, estados activos monocromos, `EmptyState` si `menus` vacío
- [x] T024 [US2] Crear `src/components/layout/AppShell.tsx`: composición `Navbar` + `Sidebar` + `<Outlet/>`; drawer móvil con backdrop y cierre al navegar; targets >= 44px, sin overflow horizontal
- [x] T025 [US2] Página `src/pages/DashboardPage.tsx` mínima (placeholder del dashboard)

## Phase 6: User Story 3 - Menú dinámico por permisos (Priority: P1)

- [x] T026 [US3] Poblar `menus` en Zustand desde `fetchMe()` en el arranque de la app
- [x] T027 [US3] Resolver rutas de menú dinámicamente: catch-all `*` dentro de `RequireAuth`+`AppShell` que mapea `pathname` → menú (→ `PlaceholderPage`) desde el store
- [x] T028 [US3] Filtrar menús con `permisos.ver === false` en sidebar y en generación de rutas
- [x] T029 [US3] Crear `src/pages/PlaceholderPage.tsx` (módulo conocido, fuera de alcance de iteración 1)

## Phase 7: User Story 4 - Protección de rutas y sesión (Priority: P2)

- [x] T030 [US4] Crear guard `RequireAuth` en `src/app/router.tsx`: sin token → `/login`
- [x] T031 [US4] Hidratación al arranque: si hay token, `fetchMe()`; `401` → `clearSession()` + redirect
- [x] T032 [US4] Crear `src/pages/ForbiddenPage.tsx` (403) y `src/pages/NotFoundPage.tsx` (404)
- [x] T033 [US4] Acceso a ruta sin `permisos.ver` → vista 403 (`ForbiddenPage`) sin datos protegidos (según spec)

## Phase 8: Verificación

- [x] T034 `npx tsc -b` sin errores
- [x] T035 `npm run build` sin errores
- [x] T036 Verificar `git status --porcelain` del backend: solo `config/cors.php` y `.env` modificados
- [x] T037 Actualizar `tasks.md` marcando tareas completadas

## Dependencies

- Phase 1 → Phase 4/5/6/7 (todo bloquea en el scaffold)
- Phase 3 → Phase 4/5 (tipos, http, store, UI primero)
- T017 → T018 → T019 (api → página → integración)
- T021/T022/T023 → T024 (componentes del shell antes que AppShell)
- T026 → T027 → T028 (menus poblados antes que rutas dinámicas)
- T030/T031 → T033 (guard antes que lógica de permisos)

## Backlog iteración 2 (según handoff backend — pendiente de aprobación)

- [ ] CRUDs de administración: `usuario`, `rol`, `permiso`, `menu`, `sesion` (`/list|view|store|update|delete` con body `fields`)
- [ ] Bandeja de notificaciones (`no-leidas`, `marcar-leida`, `mis-notificaciones`, `marcar-todas-leidas`)
- [ ] Confirmar con equipo BACK las discrepancias D1 (forma de paginación de `/list`) y D2 (¿existirá `search`?) — ver `.specify/memory/backend-handoff.md`
- [ ] Fase académica (años lectivos, niveles, grados, aulas, cursos…) cuando el BACK exponga endpoints
- [ ] `save-fcm-token` / push (cuando se requiera)
