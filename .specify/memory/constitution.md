# CRAMERFRONT Constitution

## Core Principles

### I. Arquitectura de Componentes y Estado
- **Simplicidad ante todo:** cero sobre-ingeniería. Código predecible, legible y libre de micro-bugs: sin fugas de estado, sin `useEffect` innecesarios, sin re-renders en bucle.
- **Componentes UI atómicos por `props`:** `Button`, `Input`, `Select`, `Card`, `Modal`, `Badge`, `DataTable`, `Pagination`, `EmptyState` son 100% reutilizables, desacoplados de la lógica de negocio y se comunican exclusivamente mediante `props` bien definidas.
- **Composición Padre → Hijos en navegación y perfil:** el shell (`AppShell`) compone `Navbar`, `Sidebar`, `ProfileMenu` y las vistas hijas de forma natural. El menú se renderiza dinámicamente desde el backend y funciona con paridad total en PC y móvil (sin overflow horizontal, áreas táctiles >= 44px).
- **Gestión de estado:**
  - **Zustand** para estado cliente global (sesión, perfil, menús, navegación).
  - **TanStack Query** para estado servidor (caché, peticiones, errores). El cliente HTTP centralizado es `src/lib/http.ts` (axios).
  - Ninguna de estas dos ya instaladas en el proyecto al momento de ratificar: se instala únicamente `zustand`, `@tanstack/react-query`, `axios`, `react-router-dom`, `@phosphor-icons/react` (aprobadas por el usuario). Toda librería nueva requiere aprobación previa.

### II. Contrato con el Backend (VERIFICADO — NO INVENTAR)
Fuente de verdad: `C:\wamp64\www\CRAMERBACK\BACK-INTRANET-SCHOOL` (Laravel 13.32).
- **Base URL:** `http://localhost:8000/api`.
- **Autenticación: Bearer Token** (NO cookies, NO `withCredentials`, NO CSRF). El token vive en `localStorage` bajo la clave `cramer_token`; se adjunta en `Authorization: Bearer <token>` por interceptor; en `401` se limpia sesión y se redirige a `/login`.
- **Todas las rutas de la API son `POST`** (incluso listados y `me`).
- **Envelope de respuesta:** `{ success: boolean, message: string, data: ... }`; errores: `{ success: false, message, errors? }`.
- **Paginación:** `data.data: T[]` + `data.pagination: { total, perPage, currentPage, lastPage, from, to }`.
- **Login:** `POST /usuario/login` con `{ email, password_hash }` → `data: { usuario, token }`.
- **Usuario actual:** `POST /usuario/me` → `data` con `id, nombres, apellidos, email, rol{...}, menus[]`; cada menú trae `id, menu_padre_id, nombre, icono, ruta, orden, permisos{ver,crear,editar,eliminar}`.
- **Menú por usuario:** `POST /menu/by-usuario` (árbol).
- **Códigos semánticos:** `401` sesión inválida, `403` permiso de menú, `409` conflicto (→ refetch), `422` validación (→ errores de campo), `429` throttle de login (respuesta con `Retry-After`).
- **Listados `/list`:** body JSON `{ perPage, page, sort, direction, fields: [{ field, value }] }` (máx `perPage` 100; campo fuera de whitelist → `422`). **Verificado en código:** no existe parámetro `search` aún. Respuesta: `data: { data: [], pagination: { total, perPage, currentPage, lastPage, from, to } }` (el handoff del backend afirma otra forma clásica; ver discrepancias en `.specify/memory/backend-handoff.md`).
- **Menú:** pintar desde `POST /usuario/me` (`menus[]` plano con `permisos`); `POST /menu/by-usuario` es alternativa sin `permisos`.
- Handoff operativo completo del backend: `.specify/memory/backend-handoff.md` (recursos activos, errores, orden sugerido, Fase académica pendiente).
- **PROHIBIDO** crear, asumir o "mejorar" endpoints, campos o formas de respuesta no verificados. Si algo falta en el backend, se DETIENE y se PREGUNTA al usuario antes de escribir código.

### III. Estética y Diseño (Referencia: estilo Google Antigravity)
- **Flujo "primero maquetación monocromática, al final se pinta":** toda estructura, espaciado, jerarquía y estado se construye en la escala de grises oficial **Adobe Spectrum 2 (solo tema light, ver `.specify/memory/grays.md`)**: lienzo `gray-25` (`#FFFFFF`), superficies `gray-50` / `gray-75`, texto primario `gray-900` (`#131313`), texto secundario `gray-600` (`#717171`), bordes `gray-100` / `gray-200` / `gray-300`. Contraste mínimo: texto ≥ 4.5:1, componentes activos no-texto ≥ 3:1. El color de acento se aplica solo al final y con máxima moderación.
- **Prohibido:** líneas divisorias duras tipo tabla cuadriculada, sombras pesadas, gradientes estridentes, diseño genérico saturado de "pastillas" de colores.
- **Sí se usa:** mucho aire, tipografía limpia, contraste editorial fuerte, `bg-white` vs `bg-gray-50`, bordes casi imperceptibles (`border-gray-100`), radios amplios (`rounded-2xl`), botones pill solo en acciones primarias/secundarias claras.
- **Gestalt:** proximidad (agrupar controles relacionados), similitud (acciones del mismo nivel comparten estilo), figura-fondo (lienzo / tarjetas / modales separados), continuidad (alineación estricta de grillas).
- **Menor carga cognitiva:** máximo una acción primaria por pantalla; revelación progresiva.

### IV. Precisión de Copy
- Cada palabra cumple una función. Prohibido texto de relleno, redundancias o mensajes largos tipo asistente.
- Etiquetas, botones, alertas y estados vacíos: cortos, directos, en español.

### V. Seguridad Frontend
- Token solo en `localStorage` (`cramer_token`); jamás loguear el token ni exponerlo en URLs/`data-*`.
- Nunca enviar credenciales por query string. Interceptor único de `Authorization`.
- `401` global ⇒ limpiar store + redirigir a `/login`. `403` ⇒ vista de "sin permiso", sin fuga de datos.
- CORS en el backend con origen exacto `http://localhost:5173` (sin `*` en producción); el front no depende de cookies.

## Development Workflow (Spec-Driven Development)
1. Flujo obligatorio: `constitution` → `spec` → `plan` → `tasks` → `implement` → verificar.
2. Artefactos en `.specify/specs/NNN-nombre/{spec.md, plan.md, tasks.md}`; se actualiza `tasks.md` al completar cada bloque.
3. **Specs de UX/pantallas/módulos:** redactarse según el protocolo de `.specify/memory/ux-spec-protocol.md` (estructura lógica en 5 secciones; prohibido color/medidas/código visual en fase de spec).
4. Verificación final de cada iteración: `npx tsc -b` y `npm run build` sin errores.
5. Cambios en el backend limitados exclusivamente a los archivos aprobados por el usuario (iteración 1: `config/cors.php` y `.env`).
6. Eficiencia: no re-leer archivos ni re-ejecutar comandos sin necesidad; cambios mínimos.

## Governance
La Constitution tiene prioridad sobre prácticas ad-hoc. Toda decisión que entre en conflicto con ella se escala al usuario antes de implementar. Cada revisión de tarea verifica el cumplimiento de los principios II, III y V.

**Version**: 1.2.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-11
