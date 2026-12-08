# Plan 003 — Administración de Menús, Roles y Permisos

## Backend

- Migración `2026_12_04_000003_add_roles_area_and_menus_es_tecnico.php`:
  - `roles.area` nullable.
  - `menus.es_tecnico` booleano por defecto falso.
  - Semilla de áreas por slug.
  - Marca `es_tecnico` en `/menu` y `/notificaciones-test`.
- `Rol` y `Menu`: agregar `area` / `es_tecnico` a `fillable`.
- `MenuService`:
  - `syncRole(rolId, menus)`: reemplaza solo las filas del rol (transacción).
  - `cloneRole(from, to, mode)`: copia filas con upsert.
  - `batchApply(menuId, rolIds, permisos)`: upsert solo de los roles seleccionados.
- `MenuController`: validaciones y endpoints `sync-role`, `clone-role`, `batch-apply`.
- `routes/api.php`: rutas protegidas con `menu.permission:/menu,editar`.
- `RolController`: aceptar `area` en store/update.
- `RolService::delete`: limpiar `menu_rol` del rol eliminado.

## Frontend

- `features/roles/api.ts`: tipos `area`, `es_tecnico`; métodos `syncRole`, `cloneRole`, `batchApply`.
- `features/roles/access.ts`: presets, cascada, agrupación y utilidades del árbol.
- `features/roles/MenuMatrixPage.tsx`: vista dual sin inputs ni selects.
  - Chips de roles agrupados por área.
  - Pestañas de módulos con contador.
  - Rejilla de 2–3 columnas y presets por módulo.
  - Modo "Por menú" con selección por área y acciones directas.
  - Barra de guardado solo con cambios pendientes.

## Verificación

- `npx tsc -b`
- `npm run lint`
- `npm run build`
- Pruebas curl de `clone-role`, `sync-role`, `batch-apply` con roles temporales y limpieza posterior.
