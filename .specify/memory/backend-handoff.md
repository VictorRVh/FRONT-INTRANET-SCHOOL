# Handoff del Backend (fuente: equipo BACK, 2026-12-03)

> Memoria Spec-Kit. Instrucciones operativas del backend para el frontend. Donde el handoff y el **código verificado** difieren, manda el código (Constitución II) y la discrepancia queda listada abajo para confirmación del equipo BACK.

## 1. Base URL y CORS
- API: `http://localhost:8000/api` (`php artisan serve`).
- CORS: origen permitido por env `CORS_ALLOWED_ORIGINS` (`.env` = `http://localhost:5173`). Si el front corre en otro puerto, ajustar ese env y recargar el back.

## 2. Convención de respuestas
Siempre JSON:
```json
// Éxito (200/201)
{ "success": true, "message": "Texto legible", "data": ... }

// Error (400/401/403/404/409/422/429)
{ "success": false, "message": "...", "errors": { ... } }  // errors solo si hay validación
```

## 3. Endpoints — TODOS son POST (incluidos listados)
- `POST /api/usuario/login` → abre sesión (sin token; throttle 5 intentos/2 min por IP+email).
- `POST /api/usuario/me` → perfil actual.
- `POST /api/usuario/save-fcm-token` → push.
- `POST /api/{recurso}/list|view|store|update|delete`
- Recursos activos: `usuario`, `rol`, `permiso`, `menu`, `sesion`, `notificacion`, `notificacion-test`, `dispositivo`.
- Login envía `{ email, password_hash }`; `data` incluye el token plano (guardar; nunca se vuelve a mostrar).
- Auth: `Authorization: Bearer <token>` en todos los endpoints protegidos (todo salvo login). Token vencido → `401`.
- Permisos: `403` si el rol no tiene `puede_ver` en el menú que guarda la ruta. El handoff sugiere `POST /api/menu/by-usuario` para pintar el menú.

## 4. Listados (`/list`) — body JSON, no query string (según handoff)
```json
{ "perPage": 15, "page": 1, "search": "texto", "fields": [ { "field": "activo", "value": "1" } ] }
```
- `perPage` máx 100; `fields` fuera de whitelist → `422`.
- Handoff afirma respuesta `data: { current_page, data: [...], per_page, total, last_page, ... }`.

## 5. Errores a manejar en el front
`401` (re-login) · `403` (sin permiso) · `404` · `409` (conflicto → refetch) · `422` (errores de campo) · `429` (mensaje con `Retry-After`).

## 6. Cosas a tener presentes
- Passwords se envían como `password_hash` (texto plano en login; el back hashea). **No usar campo `password`.**
- El backend guarda solo el hash de sesión; si se pierde el token en el front es irrecuperable → re-login.
- Menús: permisos dependen de `menus` + `menu_rol`; sin menú asignado la ruta responde `403` aunque el rol exista.
- Tema académico (BD nueva): existe schema + seeders (años lectivos, niveles, grados, aulas, cursos, docentes, estudiantes…) **sin endpoints académicos aún**. Si el front los necesita → Fase 2 (horarios, matrícula…) con sus rutas.

## 7. Orden sugerido en el front
1. Cliente HTTP con baseURL + interceptor (Bearer, 401→login, 409→refetch, 422→errores de campo, 429→Retry-After).
2. Pantalla login → guardar token + menú → ruteo con guard de permisos.
3. CRUDs de administración (`/list|view|store|update|delete` con body `fields`).
4. Bandeja de notificaciones (`no-leidas`, `marcar-leida`, `mis-notificaciones`).

---

## Discrepancias VERIFICADAS contra el código (2026-12-03)

| # | Handoff dice | Código real (verificado) | Impacto |
|---|---|---|---|
| D1 | Respuesta de `/list`: `{ current_page, data, per_page, total, last_page }` | `Service::paginateQuery` devuelve `{ data: [...], pagination: { total, perPage, currentPage, lastPage, from, to } }` (idéntico en `Controller::paginateQuery`) | Tipo `Paginated<T>` del front sigue la forma del código. **Confirmar con equipo BACK cuál vale.** |
| D2 | Body `/list` acepta `search` | No hay ninguna lectura de `search` en `app/` (ni en services ni controllers) | No implementar búsqueda hasta que exista. Sí existen `sort`/`direction` (no mencionados en el handoff). |
| D3 | Usar `POST /menu/by-usuario` para pintar el menú | `by-usuario` devuelve el árbol **sin `permisos`**; `POST /usuario/me` devuelve `menus[]` **planos con `permisos{ver,crear,editar,eliminar}`** y, con el seed, `super_admin`/`admin` tienen todos los `menu_rol` | El front usa `me.menus` (permisos para guards + pintado). `by-usuario` queda como alternativa si se quiere el árbol ya anidado. |

## Estado de adopción en el front (iteración 1)
- ✅ Cliente HTTP con baseURL + Bearer + 401→login + 429→Retry-After (login).
- ✅ Login → token en `localStorage` → ruteo con `RequireAuth` + permisos de menú.
- ✅ 409→refetch y helper de errores de campo (422) disponibles en `src/lib/http.ts`.
- ⏸️ CRUDs, notificaciones, FCM y Fase académica: iteraciones siguientes.
