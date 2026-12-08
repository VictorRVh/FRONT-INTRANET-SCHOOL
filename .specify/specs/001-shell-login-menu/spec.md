# Feature Specification: Shell, Login y Menú Dinámico

**Feature Branch**: `001-shell-login-menu`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Frontend React + Tailwind para CRAMER: shell responsive con Navbar/Sidebar/ProfileMenu, login con Bearer Token y menú dinámico según permisos del backend. Alcance de iteración 1: solo Shell + Login + menú dinámico (sin CRUDs)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Login con credenciales (Priority: P1)

Un usuario ingresa email y contraseña; el frontend llama `POST /api/usuario/login` con
`{ email, password_hash }`, recibe `{ success, message, data: { usuario, token } }`, guarda
el token en `localStorage` (`cramer_token`) y el usuario/menús en Zustand, y lo dirige al shell.

**Why this priority**: sin login no hay sesión, no hay menú y no hay shell. Es la puerta de
toda la aplicación.

**Independent Test**: abrir `/login` con backend corriendo (`php artisan serve`), ingresar
credenciales válidas → redirige al shell con el menú visible. Credenciales inválidas →
muestra `401` "Credenciales inválidas" sin navegar.

**Acceptance Scenarios**:

1. **Given** el usuario está en `/login` sin token, **When** envía credenciales válidas,
   **Then** el token se guarda en `localStorage`, se navega a `/` y el shell muestra el menú.
2. **Given** credenciales incorrectas, **When** envía el formulario, **Then** se muestra el
   mensaje del backend (`Credenciales inválidas`) en el formulario, sin cambiar de ruta.
3. **Given** el backend responde `429` (throttle de login), **When** el usuario reintenta,
   **Then** se muestra un mensaje de "demasiados intentos" sin enviar más peticiones.
4. **Given** el usuario ya tiene token válido en `localStorage`, **When** navega a `/login`,
   **Then** se redirige al shell (ya está autenticado).

---

### User Story 2 - Shell responsive con Navbar, Sidebar y ProfileMenu (Priority: P1)

Tras autenticarse, el usuario ve el shell: `Navbar` superior con nombre de producto y
`ProfileMenu` (nombre, rol, cerrar sesión), `Sidebar` con el menú agrupado, y el área de
contenido. En móvil, el sidebar es un drawer accesible desde un botón hamburguesa.
Áreas táctiles >= 44px, sin overflow horizontal.

**Why this priority**: es el contenedor de todo el producto; sin él no hay navegación
coherente en PC ni móvil.

**Independent Test**: en viewport de 1440px y de 375px, el sidebar se despliega/oculta
correctamente, el contenido no se desborda y el menú es navegable.

**Acceptance Scenarios**:

1. **Given** el usuario autenticado en PC, **When** carga el shell, **Then** el sidebar
   muestra el menú con grupos y subgrupos, y el contenido se renderiza al lado.
2. **Given** el usuario en móvil (<=768px), **When** toca el botón hamburguesa, **Then**
   el sidebar se abre como drawer con fondo, y se cierra al tocar fuera o seleccionar una ruta.
3. **Given** el usuario en el shell, **When** abre el `ProfileMenu`, **Then** ve nombre,
   email, rol y la opción "Cerrar sesión" que limpia `localStorage` y navega a `/login`.

---

### User Story 3 - Menú dinámico por permisos del backend (Priority: P1)

El sidebar se construye desde `data.menus` de `POST /api/usuario/me`: cada menú aporta
`nombre`, `icono`, `ruta`, `menu_padre_id` y `permisos{ver,crear,editar,eliminar}`. Los
menús padre (`ruta === null`) agrupan; los hijos con `ruta` generan enlaces. Un menú sin
`permisos.ver` no se renderiza.

**Why this priority**: es la función diferenciadora del producto respecto a un layout
genérico; garantiza que el usuario solo vea lo que el backend autoriza.

**Independent Test**: con un usuario `super_admin` y otro con permisos limitados, el
sidebar muestra exactamente los menús que `me` devuelve, sin elementos extra.

**Acceptance Scenarios**:

1. **Given** `me` devuelve menús anidados por `menu_padre_id`, **When** se monta el sidebar,
   **Then** los grupos padre muestran sus hijos ordenados por `orden`.
2. **Given** un menú hijo con `ruta: '/usuarios'` y `permisos.ver: true`, **When** se
   renderiza, **Then** aparece el enlace y al navegar se muestra la página de Usuarios.
3. **Given** un menú con `permisos.ver: false`, **When** se construye el sidebar, **Then**
   no aparece en la interfaz.
4. **Given** `icono: 'cog'`, **When** se renderiza, **Then** se muestra el ícono Phosphor
   correspondiente (mapeado), con fallback neutro si el nombre es desconocido.

---

### User Story 4 - Protección de rutas y sesión (Priority: P2)

Rutas protegidas exigen token; sin token se redirige a `/login`. Si el backend responde
`401` en cualquier petición, la sesión se limpia y se navega a `/login`. Una ruta sin
permiso `ver` en el menú muestra "403 sin permiso" en lugar de datos.

**Why this priority**: es la capa de seguridad que evita estados inconsistente o fugas.

**Independent Test**: borrar `cramer_token` y navegar a `/usuarios` → redirige a `/login`.
Simular `401` → misma limpieza.

**Acceptance Scenarios**:

1. **Given** sin token, **When** navega a `/`, **Then** redirige a `/login`.
2. **Given** token expirado, **When** se dispara `POST /usuario/me`, **Then** `401` limpia
   el store y redirige a `/login`.
3. **Given** usuario sin `permisos.ver` en una ruta, **When** navega, **Then** ve una
   página de "403 sin permiso" sin contenido protegido.

---

### Edge Cases

- El backend no está corriendo (`connection refused`): el login muestra "Error de conexión"
  sin romper la UI ni reintentar en bucle.
- `menus` viene vacío: el shell muestra un `EmptyState` en el sidebar.
- Un hijo tiene `menu_padre_id` que no existe en la respuesta: se ignora (no se crashea).
- Token presente pero `me` devuelve `401`: se limpia y redirige a `/login`.
- Icono desconocido en `icono`: fallback a ícono neutro (sin error de render).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El frontend DEBE enviar `POST /api/usuario/login` con `{ email, password_hash }` y
  tratar `data.token` como Bearer Token.
- **FR-002**: El frontend DEBE persistir el token en `localStorage` bajo `cramer_token` y adjuntarlo
  en `Authorization: Bearer <token>` en todas las peticiones vía interceptor.
- **FR-003**: El frontend DEBE obtener el usuario actual con `POST /api/usuario/me` y mapear
  `data.menus` a la estructura del sidebar.
- **FR-004**: El sidebar DEBE renderizar los menús agrupados por `menu_padre_id`, ordenados por
  `orden`, filtrando los que tengan `permisos.ver === false`.
- **FR-005**: El shell DEBE ser responsive: sidebar fijo en PC, drawer en móvil (<=768px), con
  áreas táctiles >= 44px y sin overflow horizontal.
- **FR-006**: El `ProfileMenu` DEBE mostrar nombre, email y rol, y "Cerrar sesión" que limpia
  `localStorage`, resetea Zustand y navega a `/login`.
- **FR-007**: Rutas protegidas DEBEN exigir token; sin token → redirect a `/login`.
- **FR-008**: Un `401` global DEBE limpiar la sesión y redirigir a `/login`.
- **FR-009**: Un `403` DEBE mostrar una página "403 sin permiso" sin datos protegidos.
- **FR-010**: Un `429` de login DEBE mostrar un mensaje de "demasiados intentos" con `Retry-After`.
- **FR-011**: La UI DEBE construirse primero monocromática (`#FFFFFF`, `#F1F1F1`, `#111111`,
  `#6B7280`), con acento solo al final.
- **FR-012**: El copy DEBE ser corto y en español; prohibido texto de relleno.
- **FR-013**: El cliente HTTP centralizado (`src/lib/http.ts`) DEBE usar axios con `baseURL`
  `http://localhost:8000/api` y interceptores de request (Bearer) y response (401 global).

### Key Entities

- **Usuario**: `id`, `nombres`, `apellidos`, `email`, `rol{ id, nombre, slug, nivel_privilegio }`.
- **Menu**: `id`, `menu_padre_id`, `nombre`, `icono`, `ruta`, `orden`, `permisos{ ver, crear,
  editar, eliminar }`.
- **Sesión**: token Bearer en `localStorage`, usuario + menús en Zustand.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Login completo (credenciales → shell con menú visible) en <= 3 acciones del usuario.
- **SC-002**: El shell carga en PC (1440px) y móvil (375px) sin overflow horizontal y con
  áreas táctiles >= 44px.
- **SC-003**: 100% de los menús renderizados coinciden con `data.menus` del backend (sin extras,
  sin faltantes con `permisos.ver: true`).
- **SC-004**: 0 errores de TypeScript y build limpio (`npm run build` sin errores).
- **SC-005**: `401` en cualquier momento redirige a `/login` y limpia `localStorage.cramer_token`.

## Assumptions

- El backend Laravel corre en `http://localhost:8000` y tiene CORS configurado para
  `http://localhost:5173`.
- La autenticación es stateless Bearer Token (no cookies, no CSRF).
- Los endpoints del backend son todos `POST` y el envelope de respuesta es
  `{ success, message, data }`.
- El seed de menús del backend es la fuente de verdad para `icono`, `ruta`, `orden`.
- Los CRUDs (Usuarios, Roles, etc.) están fuera del alcance de esta iteración.
- Los íconos se mapean con `@phosphor-icons/react` y un mapa `icono → componente` con fallback.
