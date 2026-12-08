# Implementation Plan: Shell, Login y Menú Dinámico

**Branch**: `001-shell-login-menu` | **Date**: 2026-12-01 | **Spec**: [.specify/specs/001-shell-login-menu/spec.md](./spec.md)

**Input**: Feature specification from `.specify/specs/001-shell-login-menu/spec.md`

## Summary

Aplicación SPA de administración (CRAMER) con autenticación Bearer Token, shell responsive
(Navbar + Sidebar dinámico + ProfileMenu) y menú construido desde `POST /api/usuario/me`.
Alcance iteración 1: **Shell + Login + menú dinámico**; CRUDs fuera de alcance. La UI se
maqueta monocromática primero y el acento se aplica al final.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19

**Primary Dependencies**: Vite 7, Tailwind CSS v4, react-router-dom 7, zustand 5,
@tanstack/react-query 5, axios 1, @phosphor-icons/react 2

**Storage**: `localStorage` (clave `cramer_token`); estado de sesión en Zustand; caché de
servidor en TanStack Query

**Testing**: verificación por `npx tsc -b` (typecheck) + `npm run build` (build). Sin suite
de tests unitarios en iteración 1 (se agrega cuando haya módulos con lógica).

**Target Platform**: Web moderno (Chrome/Firefox/Edge), desktop 1440px y móvil 375px

**Project Type**: Web application SPA (single project)

**Performance Goals**: build sin errores; sin re-renders en bucle; sidebar render de una
sola pasada desde `me.menus`

**Constraints**: sin `useEffect` redundantes; sin fugas de estado; copy corto en español;
monochrome-first

**Scale/Scope**: 1 shell, 1 login, N menús dinámicos (seed actual: ~9), 0 CRUDs en esta iteración

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Gate (constitution) | Estado |
|---|---|---|
| I | Simplicidad, componentes atómicos por props, composición padre→hijo, Zustand + TanStack Query | ✅ cumplido |
| II | Contrato backend verificado (Bearer, POST único, envelope, paginación), cero invención de endpoints | ✅ cumplido |
| III | Monochrome-first, Gestalt, sin dividers duros/sombras pesadas | ✅ cumplido |
| IV | Copy corto y en español, sin relleno | ✅ cumplido |
| V | Token solo en localStorage, 401 global → login, sin secretos en URL | ✅ cumplido |
| — | Dependencias nuevas aprobadas: zustand, @tanstack/react-query, axios, react-router-dom, @phosphor-icons/react | ✅ aprobadas por usuario |
| — | Backend: solo `config/cors.php` + `.env` (CORS_ALLOWED_ORIGINS) | ✅ aprobado |

**Resultado**: GATE PASADO. Sin violaciones que justificar.

## Project Structure

### Documentation (this feature)

```text
.specify/specs/001-shell-login-menu/
├── spec.md              # Especificación funcional
├── plan.md              # Este archivo
└── tasks.md             # Lista de tareas ordenadas
```

### Source Code (repository root)

```text
CRAMERFRONT/
├── index.html
├── package.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts
├── .env                      # VITE_API_BASE_URL=http://localhost:8000/api
├── .env.example
├── public/
└── src/
    ├── main.tsx              # ReactDOM root + providers
    ├── app/
    │   ├── providers.tsx     # QueryClientProvider
    │   └── router.tsx        # createBrowserRouter + guards
    ├── lib/
    │   ├── http.ts           # axios instance + interceptors (Bearer, 401 global)
    │   └── types.ts          # Tipos API (Usuario, Menu, envelope, paginación)
    ├── stores/
    │   └── auth.ts           # zustand: token, usuario, menus, permisos, login/logout
    ├── features/
    │   └── auth/
    │       ├── api.ts        # login(), fetchMe()
    │       └── LoginPage.tsx
    ├── components/
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── Input.tsx
    │   │   ├── Card.tsx
    │   │   ├── Spinner.tsx
    │   │   └── EmptyState.tsx
    │   ├── layout/
    │   │   ├── AppShell.tsx      # composición Navbar + Sidebar + <Outlet/>
    │   │   ├── Navbar.tsx        # hamburguesa (móvil), marca, ProfileMenu
    │   │   ├── Sidebar.tsx       # menú dinámico, grupos, drawer móvil
    │   │   └── ProfileMenu.tsx   # nombre, rol, cerrar sesión
    │   └── icons/
    │       └── menuIcon.ts       # mapa icono string → componente Phosphor + fallback
    └── pages/
        ├── DashboardPage.tsx     # placeholder inicial
        ├── PlaceholderPage.tsx    # ruta conocida sin módulo aún (ej. /usuarios)
        ├── ForbiddenPage.tsx      # 403
        └── NotFoundPage.tsx       # 404

# Backend (aprobado, 2 archivos)
BACK-INTRANET-SCHOOL/
├── config/cors.php           # origins desde env CORS_ALLOWED_ORIGINS
└── .env                      # + CORS_ALLOWED_ORIGINS=http://localhost:5173
```

**Structure Decision**: Single project SPA. Un solo árbol `src/` con capas `lib` (HTTP/tipos),
`stores` (cliente), `features` (dominios), `components` (UI atómica + layout), `pages` (rutas).

## Design Notes

- **Token storage**: `localStorage["cramer_token"]`. Zustand `auth` guarda `token`, `usuario`,
  `menus`. Hidratación inicial: si hay token, `POST /usuario/me` al montar la app; si `401`,
  `clearAuth()` + redirect `/login`.
- **Interceptors**: request → header `Authorization`. Response → `401` (excepto en
  `/usuario/login` y `/usuario/me`) → `clearAuth()` + redirect. Errores de red → mensaje
  "Error de conexión" sin retry automático.
- **Menú**: `menus` de `me` se agrupan por `menu_padre_id`; padres (`ruta: null`) son grupos
  colapsables; hijos generan `NavLink`. Solo se renderiza si `permisos.ver === true`.
- **Icons**: mapa `icono → componente Phosphor` para semillas conocidas
  (`dashboard, cog, user, shield, menu, bell, key, clock, device-mobile`); fallback `Question`.
- **Rutas**: `/login` (pública) y rutas protegidas bajo un `RequireAuth` guard. Rutas de
  menú generan `PlaceholderPage` (módulos fuera de alcance). Ruta `/` redirige al primer
  menú permitido (o `/dashboard`).
- **Responsive**: sidebar fijo `w-64` en >= `lg`; en móvil, drawer con `fixed inset-y-0`
  + backdrop; botón hamburguesa en Navbar. Targets táctiles `min-h-11` (44px).
- **Monochrome-first**: tokens Tailwind (`bg-white`, `bg-zinc-50`, `text-zinc-900`,
  `text-zinc-500`, `border-black/5`). Acento: solo `text-zinc-900` como primario; sin
  colores saturados en iteración 1.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| — | No hay violaciones de constitución. | — |
