# Spec 003 — Administración de Menús, Roles y Permisos

## 1. Mapeo con Base de Datos

- `roles`: `id, nombre, slug, descripcion, area, nivel_privilegio, es_sistema, deleted_at`.
- `menus`: `id, menu_padre_id, nombre, icono, ruta, orden, es_visible, es_tecnico, deleted_at`.
- `menu_rol`: `menu_id, rol_id, puede_ver, puede_crear, puede_editar, puede_eliminar` con `UNIQUE(menu_id, rol_id)`. Es la fuente de verdad del acceso; el middleware `CheckMenuPermission` la consulta por ruta y acción.
- `permisos` / `rol_permiso`: modelo paralelo legado, no usado por el middleware. No se opera desde esta pantalla.

Implementado:
- `[NUEVO]` columna `roles.area` para agrupar roles (Dirección, Académica, Bienestar, Administrativa, TI, Comunidad).
- `[NUEVO]` columna `menus.es_tecnico` para excluir rutas técnicas/test del flujo.
- `[NUEVO - LÓGICA BACKEND]` endpoints `POST /menu/sync-role`, `/menu/clone-role`, `/menu/batch-apply`.
- Sin cambios en `menu_rol`: el índice único ya soporta upsert.

## 2. Maquetación

### Tabla única (Menús × Roles)
- Pestañas superiores para módulos (Dashboard, Administración, Académico, Aula Virtual, Evaluación, Tesorería). La tabla muestra la fila del módulo activo y sus submenús debajo.
- Columnas: roles, con la primera columna (Menú) y la cabecera (Roles) fijas.
- Celda compacta: `—`, `Ver`, `Edit`, `Total` o `Parcial` (padre con hijos mixtos). Sin switches ni botones C/E/X visibles.
- Al hacer clic en una celda se abre un popover flotante con 4 presets (`Sin acceso`, `Solo Ver`, `Operar`, `Total`) y 3 checks finos (`Crear`, `Editar`, `Eliminar`).
- En filas padre, el preset aplica a todos los hijos del módulo.
- Barra superior única: título, filtro de Área (`Todas`, `Dirección`, `Académica`, `Bienestar`, `Admin`, `Comunidad`) y botón `Guardar cambios` habilitado solo con cambios.

## 3. Reducción de Clics

- Cambiar una celda: clic en celda (1) + preset (1) = 2 clics.
- Todo un módulo: clic en la celda del padre (1) + preset (1) = 2 clics.
- Guardar: botón único `Guardar cambios` (1) cuando hay cambios.
- Cascada: activar `Crear/Editar/Eliminar` enciende `Ver`; apagar `Ver` apaga acciones.

## 4. Contrato de Estados

- Vacío: sin rol seleccionado se indica "Selecciona un rol"; módulos sin ítems muestran mensaje.
- Carga: esqueleto/spinner en la carga inicial; guardado optimista con indicador en la barra.
- Error: mensaje junto al bloque, sin perder ediciones; error de guardado conserva el estado.
- Cambios sin guardar: barra visible solo con cambios; al cambiar de rol se advierte y permite descartar.
- Confirmación/Deshacer: `Deshacer` revierte el último cambio local; eliminar rol y clonar piden confirmación.

## 5. Auditoría Teórica

- Reconocimiento antes que recuerdo: chips de roles y pestañas de módulos, sin buscadores.
- Ley de Miller / Chunking: roles agrupados por área y módulos en pestañas.
- Ley de Hick: acciones principales reducidas a tres botones por módulo.
- Tesler / Pareto: presets y clonado eliminan trabajo repetitivo.
- Doherty: respuesta inmediata y guardado bajo demanda.
- Zeigarnik: barra de cambios pendientes.
- Fitts / Von Restorff: acciones destructivas separadas y confirmadas.
- YAGNI: rutas técnicas ocultas con `es_tecnico`.
