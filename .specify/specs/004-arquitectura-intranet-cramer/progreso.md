# Progreso de aplicación del backlog

## 2026-12-21 — Accesos por rol EBR

- Se aplicó en la base local una matriz de menús para los roles existentes; el
  superadministrador conserva acceso total. Secretaría gestiona admisión y
  matrícula; el docente conserva su portal y su alcance propio.
- Los roles muestran cargos: Director(a), Coordinador(a) académico(a), Docente,
  Auxiliar de educación, Psicólogo(a), Secretario(a) y Administrador(a), además
  de Estudiante, Apoderado(a) y Super Administrador.
- La matriz no implementa portales ni procesos pendientes. Estudiante,
  Apoderado(a), Auxiliar de educación y Psicólogo(a) siguen con Inicio.
- Secretaría tiene consultas financieras; el registro de cobros queda
  pendiente de las garantías transaccionales de tesorería.
- Notificaciones personales siguen pendientes de separar del acceso a la
  administración global. No se asignó ese menú a los roles operativos.
- Trabajador y recepcionador se retiraron tras reasignar sus dos cuentas a
  Secretaría, sin eliminarlas. El seeder rechaza retirar roles que aún tengan
  usuarios; el selector y las semillas dejan de ofrecerlos.
- Administración y Finanzas también se retiró, con su cuenta reasignada a
  Secretaría. Se retiró Soporte TI, que no tenía cuentas; el usuario confirmó
  que no hay un cargo separado de informática.
- El seeder actualiza solo los roles previstos, en una transacción, y conserva
  los roles ajenos. Se guardó una copia de los permisos anteriores fuera del
  repositorio.
- Se guardó también una copia de los roles retirados y sus asignaciones fuera
  del repositorio. La matriz de menús no sustituye la revisión de las rutas
  que no usan ese control.

## 2026-12-07

### Navegación modular por hubs

- Toda raíz del sidebar con hijos se agrupa en una sola entrada y un hub interno con pestañas (`/modulo/{slug}`): Académico, Aula Virtual, Evaluación y Tesorería, además de los hubs ya existentes de Administración, Institución y Año Lectivo.
- El sidebar conserva pocas entradas y no pierde accesos: cada pestaña sigue montando la página real registrada.
- `Calendarización` aparece como entrada propia y también como pestaña dentro de Año Lectivo.
- Los breadcrumbs representan `Inicio → módulo → pestaña` y se deduplican.
- Reglas compartidas: `navigation/hiddenRoutes.ts`, `navigation/modulos.ts`, `navigation/ModuloPage.tsx`.
- `Aulas` mantiene tabs `Aulas`/`Grupos`; los grupos muestran aula, curso y docente por nombre.

Verificación: `tsc`, `lint` y `build` correctos.

## 2026-12-07

### Año lectivo, calendarización y aulas

- `Año Lectivo` ahora es un hub con pestañas `Años` y `Bimestres`; el formulario de año usa un selector con el año anterior, el actual y dos posteriores.
- `Calendarización` es una entrada propia del sidebar: 12 tarjetas mensuales → calendario grande del mes → clic por día → guardado por año. Solo admite días dentro del rango del año lectivo y persiste en `anio_lectivo_dias`.
- Backend: migración `2026_12_07_000002_create_anio_lectivo_dias_table`, `CalendarioService`, endpoints `POST /anio-lectivo/calendario` (ver) y `/calendario-sync` (editar), con reemplazo transaccional y validación previa completa.
- `Aulas` ahora es un hub con pestañas `Aulas` y `Grupos`; Grupos reutiliza el catálogo de cursos de Institución y muestra aula, curso y docente por nombre, no por ID.
- Se retiraron del sidebar `Periodos` y `Grupos`, integrados dentro de sus módulos.
- `Cursos` incorpora el campo `Horas` y ya no muestra descripciones redundantes.

Verificación: `tsc`, `lint`, `build` correctos; **122 pruebas backend** y 479 aserciones en verde; calendario cubierto con 5 pruebas específicas.

## 2026-12-07

### Módulo Institución

- Se agregó `Institución` al sidebar, con acceso solo si el actor puede ver niveles, grados y cursos.
- Se retiraron del sidebar `Niveles`, `Grados` y `Cursos`; sus rutas siguen existiendo para administración autorizada.
- `Institución` es navegación por pasos, una vista a la vez: Primaria/Secundaria → grados del nivel → cursos del grado mediante el CRUD de cursos.
- Los cursos siguen siendo un catálogo global: el modelo actual no tiene relación grado–curso. El CRUD se muestra dentro del grado sin inventar una asignación.

Archivos: `src/features/institucion/{api.ts,InstitucionPage.tsx}`, `src/components/layout/Sidebar.tsx`, `src/app/MenuRoute.tsx`, `src/features/navigation/useBreadcrumbs.ts`.

Verificación: `tsc`, `lint` y `build` correctos; las tres consultas (`nivel`, `grado-area`, `curso`) respondieron 200 con datos reales.

## 2026-12-07

### Tareas aplicadas

| ID | Estado | Evidencia |
|---|---|---|
| SEG-028 | Completado | La página `NotificacionesPage` usa exclusivamente `/notificacion/mis-notificaciones`; el propietario se deriva de la sesión. La campana ya usaba las consultas propias. |
| SEG-029 | Completado | `marcar-leida` valida `id + usuario_id` en servidor, responde `404` sin revelar existencia ajena y es idempotente. `marcar-todas-leidas` ya no permite el bypass de `super_admin` ni marcar a otro usuario. |
| SEG-003 | Decidido | Jerarquía por `nivel_privilegio`: un actor solo administra roles de nivel numérico mayor (menor privilegio), nunca su propio rol. |
| SEG-004 | Completado | `usuario/store` y `usuario/update` rechazan asignar roles fuera del alcance del actor. |
| SEG-005 | Completado | `rol/update`, `menu/sync-role`, `menu/clone-role`, `menu/batch-apply` y `menu/bulk-sync` rechazan roles propios o superiores. |
| SEG-006 | Completado en rutas de matriz | El backend rechaza `crear/editar/eliminar` sin `ver` en `sync-role`, `bulk-sync` y `batch-apply`. |
| SEG-007 | Parcial | `super_admin` es inmutable por jerarquía y no puede desactivarse/eliminarse el último administrador activo ni la propia cuenta. |
| SEG-008 | Pendiente | Falta un registro de auditoría dedicado para cambios de privilegio; se decidió no improvisar una tabla. |
| SEG-009 | Parcial | 17 pruebas de privilegios cubren escalada, rol propio, rol superior, protegido, pivot inválido y continuidad. |

### Decisiones confirmadas por el usuario

- **FND-004:** rol activo seleccionable; no se suman capacidades silenciosamente.
- **FND-005:** matrícula anual como raíz; los periodos organizan evaluación.
- **FND-008:** correcciones mediante reversa, ajuste o reapertura auditada, nunca edición/borrado genérico.
- **SEG-003:** jerarquía por nivel de privilegio.
- **SEG-006:** toda acción implica `Ver`.

### Cambios realizados

- Backend:
  - `app/Http/Controllers/Notificacion/NotificacionController.php`
  - `app/Services/NotificacionService.php`
  - `app/Models/Notificacion.php` (casts de `leida` y fechas)
  - `app/Services/PrivilegioService.php`
  - `app/Http/Controllers/Rol/RolController.php`
  - `app/Http/Controllers/Usuario/UsuarioController.php`
  - `app/Http/Controllers/Menu/MenuController.php`
  - `routes/api.php` (matriz de roles bajo `/roles`; `sync-roles` legado conserva `/menu`)
  - `tests/Feature/NotificacionBandejaTest.php`
  - `tests/Feature/PrivilegioAdministracionTest.php`
- Frontend:
  - `src/features/notificaciones/NotificacionesPage.tsx`
  - `src/features/notificaciones/api.ts`

### Verificación

- `php artisan test`: **117 pruebas, 464 aserciones, todas pasan**.
- `NotificacionBandejaTest`: 8 pruebas.
- `PrivilegioAdministracionTest`: 17 pruebas.
- Frontend: `npx tsc -b` sin errores; `npm run lint` solo conserva el warning previo `set-state-in-effect` de `MenuMatrixPage`; `npm run build` correcto.

### Pendiente inmediato

- SEG-008: auditoría de cambios de privilegio.
- SEG-030: separar la administración global de notificaciones mediante una capacidad propia.
- SEG-010 a SEG-027 y SEG-031 a SEG-036: identidad, vínculos, RBAC/ABAC por alcance, archivos, sesiones y aceptación integral.
- FND-006, FND-007, FND-015, FND-021, SEG-014, SEG-032 y SEG-034 siguen bloqueadas por decisión del usuario.

### Regla

No se marca una tarea como completada por haber documentado su intención. Las filas anteriores tienen cambios y pruebas verificables; las pendientes conservan ese estado hasta nueva evidencia.

## 2026-12-15

### Portal del rol docente (EMAE §10.4, Fase A)

- **Alcance:** el docente ve **solo lo suyo** (grupos con `grupos.docente_id = usuario`), sin `menu.permission`: el servidor acota el alcance (patrón `/usuario/me`). El rol docente deja de tener el acceso administrativo amplio (39 menús) y pasa a 3 raíces: **Hoy**, **Mis Grupos**, **Asistencia**. Sin mezcla con la parte administrativa.
- **Capacidades con flujo "check" completo** (entrar → ver → actuar → guardar → feedback), densas y pensadas para carga real (tablas, no páginas aéreas):
  1. `/docente/hoy` — sesiones del día (bloque/curso/aula/estado de asistencia) con acción directa "Registrar", y tabla de pendientes (asistencia pendiente, entregas por revisar, grupos).
  2. `/docente/grupos` — listado propio (curso, aula, estudiantes, sesiones/sem.) → detalle con pestañas **Estudiantes** (roster), **Horario** (semanal) y **Notas** (lectura desde `notas_estudiante`).
  3. `/docente/asistencia` — **planilla masiva** por sesión/fecha con estado por estudiante (presente/tardanza/ausente/justificado), "Todos presentes" y **guardado en una sola llamada transaccional**; pestaña **Historial** paginado con resumen P/T/A.

### Cambios realizados

- Backend:
  - `app/Http/Controllers/Portal/DocentePortalController.php` (nuevo): `inicio`, `grupos`, `roster`, `horario`, `notas`, `asistenciaPlanilla`, `asistenciaGuardar`, `asistenciaHistorial`.
  - `routes/api.php`: grupo `Route::prefix('docente')` (8 rutas POST, solo `auth.session`).
  - `database/seeders/PortalDocenteSeeder.php` (nuevo, idempotente): menús del portal + asignación exclusiva al rol docente, cuenta de verificación, 24 estudiantes/matrículas, 6 grupos, horario (lun–vie), notas de prueba y una planilla previa.
  - `database/seeders/MenuSeeder.php` y `MenuRolSeeder.php`: 3 raíces nuevas; bloque `docente` reemplazado por `$ver(['Hoy','Mis Grupos','Asistencia'])` para instalaciones frescas.
  - Migración pendiente `2026_12_12_000001_add_laborable_to_dias_semana_table` aplicada (`php artisan migrate --force`).
- Frontend:
  - `src/features/docente-portal/{api.ts,HoyPage.tsx,GruposPage.tsx,AsistenciaPage.tsx}` (nuevo).
  - `src/app/pageRegistry.tsx`: registro de las 3 rutas con code-splitting.

### Verificación

- Backend: `php artisan route:list --path=docente` (8 rutas) y prueba end-to-end con token: login → `inicio/grupos/roster/horario/notas` → `planilla` → `guardar` → re-`planilla` (estado persistido) → `historial` → sin token **401** → estudiante fuera del grupo **422**. `/usuario/me` devuelve los 3 menús con `ruta` y `ver=true`.
- Cuenta de prueba: `docente.portal@cramerpuno.edu.pe` / `Docente2026` (rol docente, 6 grupos, 24 estudiantes en "3ro Primaria B", año lectivo 2027).
- Frontend: `npx tsc -b` sin errores; `npm run lint` solo conserva el warning previo `set-state-in-effect` de `MenuMatrixPage`; `npm run build` correcto. `hiddenRoutes.ts` no oculta `/docente/*`.

### Pendiente inmediato

- Evaluación con escala **AD/A/B/C** (requiere migración/decisión, Fase B), aula virtual para el docente y comunicados: **no implementados** (no existen en BD; nada inventado).
- Probar el recorrido completo en navegador (Hoy → Mis grupos → pestañas → Asistencia planilla/historial).

## 2026-12-21

### Rol docente completo — spec 007 (EMAE §10.4, Fase A+B)

- **Alcance:** 6 secciones del sidebar — **Hoy**, **Mis Secciones**, **Asistencia**, **Planificación**, **Evaluación**, **Convivencia** — con **44 rutas `POST /docente`** (solo `auth.session`, sin `menu.permission`; el servidor acota el alcance). El rol docente ya no entra a la parte administrativa.
- **Mapa de nombres aprobado (UX Writing):** la interfaz habla como el docente, no como la tabla. Asistencia = *Tomar lista · Resumen del mes · Avisos a Dirección*; Planificación = *Qué enseño · Plan del año · Unidades · Clases*; Evaluación = *Notas internas · Notas por competencia · Informe del periodo*; Convivencia = *Faltas leves · Reportar caso*; Hoy = *Sesiones de hoy · Pendientes · Alertas*; Mis Secciones = *Estudiantes · Resumen · Tutoría*.
- **Patrón de pestañas unificado:** las pestañas viven solo en el `Navbar` (`docenteTab`) y la página las lee (precedente `/anio-lectivo`); se eliminó el `TabNavigation` interno duplicado y el parámetro `tab`.
- **Renombre completo (aprobado):** `/docente/asistencia-planilla` → `/docente/asistencia-dia`, `planilla()` → `asistenciaDia()`, `guardarPlanilla()` → `guardarAsistencia()`, `Planilla` → `AsistenciaDia`, `SesionPlanilla` → `SesionAsistenciaDia`.
- **Reglas de negocio respetadas:** escala oficial solo `AD/A/B/C` con **captura manual** del nivel (el vigesimal es registro auxiliar, no se convierte); sin promedio entre periodos; conclusión ≤350 caracteres y observaciones en campo aparte; transversales excluidas de PRO/PER/RR; alerta de inasistencia a los 60 días (el retiro lo decide Dirección); sin datos de pago (Ley 27665); el docente no aprueba actas ni cierra año en SIAGIE; sin borrado (historial preservado).

### Cambios realizados

- Backend:
  - 6 migraciones (`cneb_curriculo`, `planificacion`, `evaluacion_ebr`, `alertas_inasistencia`, `tutoria`, …) y 12 modelos; `niveles_competencia` propia; `programaciones_anuales` sin cabecera; `unidades_didacticas` + pivote; `criterios_evaluacion` por competencia; `citaciones` propia; `alertas_inasistencia` persistida.
  - `Portal/{DocentePortalController,DocentePlanificacionController,DocenteEvaluacionController,DocenteConvivenciaController,DocenteTutoriaController}.php`; rutas `routes/api.php` (44 `/docente` + 5 `api/academico/area-curricular/*`).
  - `DocentePortalController::periodos()` + `POST /docente/periodos` (selector de Evaluación) y `aula_id` en la respuesta de `/docente/grupos` (la tutoría se da por aula).
  - `CompetenciaController`/`CompetenciaService`: validación de `area_curricular_id` (`nullable`/`sometimes`, tabla `areas_curriculares`) y eager-load `areaCurricular` — sin esto el selector aprobado no persistiría ni se mostraría.
  - Menús: 120 "Áreas Curriculares" bajo el menú 69; roles 1,2,3,5,6; portal 71-76.
- Frontend:
  - `src/features/shared/api.ts`: `RESOURCE_PATHS['area-curricular']`, ~25 tipos nuevos y `docenteApi` reescrito (40+ métodos).
  - `src/features/docente-portal/`: `pestana.ts` (`usePestanaDocente`) y páginas `HoyPage` (3 pestañas), `GruposPage` (Estudiantes/Resumen/Tutoría con PTA, registros y citaciones), `AsistenciaPage`, `PlanificacionPage`, `EvaluacionPage`, `ConvivenciaPage`.
  - `src/components/layout/AppShell.tsx`: `docenteTabs` de las 6 secciones con las etiquetas aprobadas; rama *Tutoría* condicional a `es_tutor`.
  - `src/app/pageRegistry.tsx`: +3 rutas `/docente/{planificacion,evaluacion,convivencia}`, registro `areaCurricularConfig`; **retirada la pantalla `Clientes`** (`clienteConfig` + `src/features/cliente/`).
  - `src/features/area-curricular/config.ts` (nuevo) y `src/features/competencia/config.ts` (selector `Área curricular` + columna de relación).

### Verificación

- Frontend: `npx tsc -b` sin errores; `npm run lint` solo conserva el warning previo `set-state-in-effect` de `MenuMatrixPage`; `npm run build` correcto (las 6 páginas del portal salen con code-splitting).
- Backend: `php -l` limpio en los 4 archivos tocados; `route:list --path=docente` = **44**, `--path=academico/area-curricular` = **5**.
- Smoke: `smoke.php` **0 fallos** (43 endpoints con token docente + RN-01/04/11/13 e idempotencias), `smoke_admin.php` **0 fallos** (CRUD `area-curricular` 201/200/200/200, docente → 403, sin token → 401) y `smoke_competencia.php` **0 fallos** (store/update/view con `area_curricular_id`, relación `area_curricular.nombre` cargada, sin área → `null`, área inexistente → 422).

### Decisiones del usuario (21/12/2026)

- **Umbrales vigesimal → AD/A/B/C:** se mantiene la **captura manual** del nivel; el vigesimal es solo registro auxiliar y el sistema no convierte escalas.
- **Retirar `comprobante-pago` del frontend:** eliminado `src/features/comprobante-pago/` (no estaba en `pageRegistry`) y la entrada `cliente` de `RESOURCE_PATHS`. Se conserva `RESOURCE_PATHS['comprobante-pago']` porque lo usa `detalle-comprobante`.

### Pendiente inmediato

- Probar el recorrido completo en navegador (Hoy → Mis Secciones → las 6 secciones).
