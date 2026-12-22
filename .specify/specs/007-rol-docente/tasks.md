# Tasks: portal del rol docente (iteración 007)

> Bloques en orden. Cada bloque se marca solo con evidencia verificable (regla de `.specify/specs/004.../progreso.md`).

## Bloque 0 — Especificación

- [x] Inventariar tablas, modelos, rutas y permisos del backend (informe al usuario, 21/12/2026).
- [x] Verificar estado real de la BD `cramerdata` (tablas curriculares vacías; `notas_estudiante` = 372 filas).
- [x] Redactar `spec.md` (protocolo UX, 5 secciones) con las 14 reglas RN-01…RN-14.
- [x] Redactar `plan.md` (migraciones, modelos, endpoints, seeders, impacto frontend).
- [x] Registrar decisiones D1…D8 con la alternativa descartada.

## Bloque 1 — Migraciones y modelos (backend)

- [x] M1 currículo CNEB: `areas_curriculares`, `estandares_aprendizaje`, `competencias.area_curricular_id/es_transversal`, `cursos.area_curricular_id`, `capacidades.competencia_id` (+ backfill), `desempenos.grado_id/edad_*`, `grados.ciclo`.
- [x] M2 planificación: `programaciones_anuales`, `unidades_didacticas`, `unidad_didactica_competencia`, `sesiones_clase.unidad_didactica_id/proposito/...`, `elementos_evaluacion.unidad_didactica_id`.
- [x] M3 evaluación: `criterios_evaluacion`, `niveles_competencia`, `elementos_evaluacion.criterio_evaluacion_id/evidencia`, `calificaciones.valoracion`.
- [x] M4 `alertas_inasistencia`.
- [x] M5 `incidentes_convivencia`.
- [x] M6 tutoría: `plan_tutorial_aulas`, `registros_tutoria`, `citaciones`.
- [x] Modelos Eloquent (12) + relaciones en modelos existentes (`Competencia`, `Capacidad`, `Desempeno`, `ElementoEvaluacion`, `Calificacion`, `SesionClase`, `Grado`, `Curso`, `Grupo`, `Aula`, `ProgramacionCompetencia`).
- [x] `php artisan migrate` sin errores en `cramerdata` (6/6 DONE, 21/12/2026).
- [x] Reparar referentes del esquema anterior: `CapacidadService`, `CapacidadController`, `ProgramacionCompetencia::capacidades()` (columna retirada).
- [x] Desbloquear `php artisan route:list`: retirar el bloque roto `/tesoreria/cliente` (`ClienteController` inexistente rompía la carga del archivo de rutas).

## Bloque 2 — Seeders

- [x] `CargoSeeder`: alta del cargo `Tutor`.
- [x] `CurriculoCnebSeeder`: áreas CNEB por nivel (8+10), `grados.ciclo` (III–VII), 2 competencias transversales verbatim de EMAE §01.
- [x] `MenuSeeder` / `MenuRolSeeder` / `PortalDocenteSeeder`: 6 raíces del portal (renombre a **Mis Secciones**), matriz `menu_rol` del rol docente y exclusión de las raíces del portal en `admin`/`trabajador`/`direccion` (se conservan en `super_admin`).
- [x] `PortalDocenteSeeder`: asignación Tutor del aula 1 + PTA, incidente leve y citación de prueba (idempotente).
- [x] `MenuSeeder`: hijo `Áreas Curriculares` (`/area-curricular`) bajo la raíz Evaluacion para el catálogo CNEB.
- [x] Ejecutar seeders y verificar `menus`/`menu_rol`/`cargos`/`areas_curriculares`/`grados.ciclo` en BD (6 raíces solo para `docente` + `super_admin`).

## Bloque 3 — Endpoints del portal (backend)

- [x] `resumen` (contadores + accesos + `es_tutor`).
- [x] `asistencia-resumen`, `asistencia-avisos`, `asistencia-aviso-derivar`.
- [x] `curriculo` (árbol solo lectura).
- [x] `programacion-anual` + `programacion-anual-guardar`.
- [x] `unidades` + `unidad-guardar`.
- [x] `sesiones` + `sesion-guardar`.
- [x] `criterios` + `criterio-guardar`.
- [x] `evaluacion-registro`, `evaluacion-evidencia-guardar`, `evaluacion-valoracion-guardar`.
- [x] `evaluacion-notas`, `evaluacion-nivel-guardar` (RN-01/02/04/05/06).
- [x] `informe-periodo` (RN-03, RN-06, RN-14).
- [x] `convivencia-listar`, `convivencia-guardar`, `convivencia-derivar` (RN-13).
- [x] `tutoria-pta(-guardar)`, `tutoria-registros(-guardar)`, `citaciones`, `citacion-guardar`, `citacion-estado` (RN-12).
- [x] Ampliar `inicio` (alertas, periodos por cerrar, avisos) y `grupos` (`es_tutor`).
- [x] Registrar las rutas en `routes/api.php` (44 `/docente` + 5 `api/academico/area-curricular/*`).
- [x] `periodos` (selector de Evaluación) y `aula_id` en `grupos` (la tutoría se da por aula).
- [x] `php -l` de cada archivo + `php artisan route:list --path=docente` (**44**).

## Bloque 4 — Pruebas backend (alcance y reglas)

- [x] Login del docente de prueba → recorrido de los 6 módulos (`smoke.php`, **0 fallos**).
- [x] Alcance: `grupo_id` ajeno → `404`; incidente de estudiante fuera del roster → `422`/`404`.
- [ ] Tutoría sin cargo `Tutor` → `403`. **No ejercitable sin tocar datos:** el docente de prueba es tutor de su única aula; la rama quedó verificada solo por lectura de código.
- [x] Nivel fuera de `AD/A/B/C` → `422`; conclusión > 350 → `422`.
- [x] Reintento de guardar (niveles, PTA, citación, programación anual, convivencia) → sin duplicados.
- [x] Verificar que el rol docente **no** recibe menús administrativos en `/usuario/me` → solo `Hoy · Mis Secciones · Asistencia · Planificación · Evaluación · Convivencia`.
- [x] CRUD admin `area-curricular` (`smoke_admin.php`, **0 fallos**) y selector `area_curricular_id` de competencias (`smoke_competencia.php`, **0 fallos**).

## Bloque 5 — Frontend: núcleo

- [x] `docenteApi` + tipos en `src/features/shared/api.ts` (40+ métodos). **Renombrado** `Planilla`→`AsistenciaDia`, `planilla()`→`asistenciaDia()`, `guardarPlanilla()`→`guardarAsistencia()` y la ruta a `/docente/asistencia-dia`.
- [x] `pageRegistry.tsx`: 3 rutas nuevas (`/docente/planificacion`, `/docente/evaluacion`, `/docente/convivencia`) + `areaCurricularConfig` + retiro de `clienteConfig`.
- [x] `AppShell`: `docenteTabs` de las 6 secciones con las etiquetas aprobadas (incluye `docentePlanificacionTab`, `docenteEvaluacionTab`, `docenteConvivenciaTab`).
- [ ] Verificar home del docente → `/docente/hoy` (pendiente de recorrido en navegador).
- [x] `usePestanaDocente(validas, porDefecto)` en `features/docente-portal/pestana.ts` (pestañas solo en el Navbar).

## Bloque 6 — Frontend: módulos

- [x] **Hoy**: alertas del día + periodos por cerrar + avisos (bloque aislado) → pestañas *Sesiones de hoy · Pendientes · Alertas*.
- [x] **Mis Secciones**: pestañas Estudiantes (nómina sin datos financieros) / Resumen (accesos rápidos) / Tutoría (condicional a `es_tutor`).
- [x] **Asistencia**: pestañas **Tomar lista** / **Resumen del mes** / **Avisos a Dirección** (60 días + derivar).
- [x] **Planificación**: **Qué enseño** (árbol solo lectura) / **Plan del año** / **Unidades** / **Clases**.
- [x] **Evaluación**: **Notas internas** / **Notas por competencia** / **Informe del periodo** (con selector de periodo vía `POST /docente/periodos`).
- [x] **Convivencia**: **Faltas leves** / **Reportar caso** (distinción `incidente` ≠ `violencia_escolar`).
- [x] `features/capacidad/config.ts` → selector `competencia_id` + campo `nombre_capacidad`; `features/competencia/config.ts` → campo `nombre_competencia` (aprobado 21/12).
- [x] Selector `area_curricular_id` en el CRUD `/competencia` (aprobado 21/12): campo + columna de relación; backend con validación `exists:areas_curriculares` y eager-load `areaCurricular`.
- [x] `features/area-curricular/config.ts` (nuevo, patrón `gradoConfig`).

## Bloque 7 — Verificación y entrega

- [x] `npx tsc -b` sin errores.
- [x] `npm run lint` sin errores nuevos (solo el warning previo de `MenuMatrixPage`).
- [x] `npm run build` correcto (las 6 páginas del portal con code-splitting).
- [ ] Recorrido end-to-end en navegador con `docente.portal@cramerpuno.edu.pe`.
- [x] Actualizar `progreso.md` de la spec 004 con el bloque completado.
- [x] Entregar resumen de cambios y pendientes (catálogo CNEB, SIAGIE) al usuario.

## Pendientes documentados (no se ejecutan sin decisión)

- Endpoint roto `/tesoreria/cliente` (`ClienteController` inexistente). **Decidido el 21/12/2026:** se retiraron del frontend las pantallas `Clientes` y `Comprobantes` (`src/features/cliente/` y `src/features/comprobante-pago/`, ninguna estaba registrada en `pageRegistry`) y la entrada `cliente` de `RESOURCE_PATHS`. Se conserva `RESOURCE_PATHS['comprobante-pago']`: lo usa `detalle-comprobante/config.ts` y su endpoint backend sí existe.
- **Umbrales de conversión vigesimal → AD/A/B/C — decidido el 21/12/2026:** se mantiene la **captura manual** del nivel (D10). El vigesimal queda solo como registro auxiliar; el sistema no calcula ni convierte niveles.
- `src/features/navigation/hiddenRoutes.ts` sigue listando `/comprobante-pago` (junto a `/aplicacion-pago`, `/detalle-comprobante`, `/correlativo`, CRUD no registrados); no afecta porque no existe menú con esa ruta.
- Importación del catálogo CNEB completo (competencias, capacidades, estándares, desempeños).

## Seguimiento — planificación contextual y navegación (22/12/2026)

- [x] Planificación independiente con selector de curso y sección asignados.
- [x] Filtrar el árbol CNEB por el área vinculada al curso; no mostrar áreas ajenas.
- [x] Permitir al docente planificar competencias del área, transversales y PCI del curso.
- [x] Exigir que las competencias nuevas de una unidad estén en el plan anual.
- [x] Impedir retirar del plan anual competencias usadas por unidades.
- [x] Configurar `Área CNEB` del curso en su CRUD y validar coincidencia de nivel en Laravel.
- [x] Convivencia independiente con selector de aula/sección y alcance por grupo asignado.
- [x] Quitar pestañas y enlaces transversales duplicados; la navegación vive en el shell.
- [x] Verificar `npx tsc -b`, `npm run lint`, `npm run build`, sintaxis PHP y rutas de API.
- [ ] Recorrido visual autenticado del portal docente.
- Renombrar rutas administrativas que confunden (`/docente` CRUD vs portal `/docente/*`).
