# Plan: Portal del Rol Docente (iteración 007)

**Spec:** `spec.md` · **Backend aprobado por el usuario (21/12/2026):** seeders, rutas, controladores y migraciones del alcance · **Verificación de datos previa:** BD `cramerdata` consultada el 21/12/2026.

## 0. Hallazgos que condicionan el plan (verificados)

| Hallazgo | Consecuencia |
|---|---|
| `competencias`, `capacidades`, `desempenos`, `instrumentos_evaluacion`, `elementos_evaluacion`, `calificaciones`, `sesiones_clase`, `comunicados`, `asignaciones_personal_aula` están **vacías** (0 filas) | Las reestructuraciones de FK se aplican **sin riesgo de datos**. |
| `notas_estudiante` tiene 372 filas (datos de prueba) | Se conserva como resumen por estudiante×periodo; **no** se reescribe. |
| `capacidades` cuelga de `programacion_competencias` (planificación) | **Mezcla currículo con planificación**: se reubica bajo `competencias` (regla del usuario: no mezclar). |
| `cursos` es la oferta institucional (Aritmética, Geometría, RM…), **no** el área CNEB | EMAE §04: `Curso` no será copia informal de `AreaCurricular`. Se crea el catálogo `areas_curriculares`. |
| `grados` no tiene `ciclo` | El árbol CNEB exige Nivel/**Ciclo**/Grado: se agrega la columna. |
| `cargos` = Asesor, Co-Asesor, Auxiliar, Coordinador (sin `Tutor`) | Se agrega el cargo `Tutor` (EMAE: "es una asignación, no otro rol"). |
| Menús del portal: solo 3 raíces (`Hoy`, `Mis Grupos`, `Asistencia`) | Se amplían a **6** y se renombra `Mis Grupos` → **Mis Secciones**. |
| `comunicados` no tiene API | **No** se reutiliza para citaciones: se crea `citaciones` (proceso distinto: cita con hora y estado de asistencia). |
| Ruta rota: `/tesoreria/cliente` referencia `ClienteController` inexistente | **Fuera de alcance**; queda registrado como hallazgo para el usuario. |

## 1. Decisiones de diseño (con alternativa descartada)

| # | Decisión | Alternativa descartada y por qué |
|---|---|---|
| D1 | **Niveles por competencia en tabla nueva `niveles_competencia`** (estudiante×competencia×periodo) | Agregar `competencia_id` a `notas_estudiante`: mezclaría granularidad por competencia con `situacion`/`promedio` que son por estudiante. EMAE §04 nombra `NivelCompetenciaPeriodo` como entidad propia y pide retirar `notas_estudiante` como libreta paralela. |
| D2 | **`programaciones_anuales` sin cabecera** (una fila = competencia prevista para el año en la sección) | Cabecera + pivote: 2 tablas para un listado; el estado se guarda por fila. |
| D3 | **`unidades_didacticas` con pivote de competencias/capacidades** | Unidad con `programacion_competencia_id`: obligaría a que cada unidad cubra exactamente una competencia. |
| D4 | **`criterios_evaluacion` por competencia** (cadena del usuario: Competencia → Criterio) | Criterio como columna en `elementos_evaluacion`: perdería la reutilización entre evidencias. |
| D5 | **`citaciones` propia** | Extender `comunicados` (broadcast, estados de publicación, sin API): mezclaría procesos. |
| D6 | **`alertas_inasistencia` persistida** | Solo cálculo en vivo: no habría historial de quién derivó cuándo. |
| D7 | **CNEB de solo lectura con catálogo propio** (`areas_curriculares` + `estandares_aprendizaje`) | Sembrar el CNEB completo: **prohibido** (EMAE §09: "no se inventan datos institucionales"; los catálogos se importan de los programas oficiales). Solo se siembran las **2 competencias transversales** citadas en EMAE §01. |
| D8 | **`capacidades` → `competencia_id`** (y `desempenos` con `grado_id`) | Mantener `programacion_competencia_id`: el árbol CNEB no sería legible sin planificación previa. |
| D9 | **Mapa de nombres (UX Writing) aprobado** — la UI habla como el docente: *Tomar lista · Resumen del mes · Avisos a Dirección · Qué enseño · Plan del año · Unidades · Clases · Notas internas · Notas por competencia · Informe del periodo · Faltas leves · Reportar caso* (detalle en `spec.md` §3). Renombrar **también** endpoint y código (`asistencia-planilla` → `asistencia-dia`) | Solo cambiar etiquetas: dejaría `"planilla"` vivo en la API y en el código, que es exactamente la confusión que causó el rechazo del usuario. |
| D10 | **Vigesimal solo como registro auxiliar, con captura manual del nivel `AD/A/B/C`** (umbrales de conversión **pendientes de confirmar**, no se inventan fórmulas) | Conversión automática hardcodeada: EMAE §09 prohíbe inventar reglas; si Dirección define los umbrales después, se añade en un único punto del servidor. |
| D11 | **Se conserva `competencias.curso_id`** (de `NOT NULL` a **nullable**) y conviven `curso_id` (PCI/institucional) · `area_curricular_id` (CNEB) · `es_transversal` | Eliminar `curso_id`: rompería `CursoController::sincronizarCompetencias()` y el flujo de Cursos de los compañeros. Relaxar `NOT NULL` no rompe ninguna fila existente. |

## 2. Migraciones (6 archivos, agrupados por dominio)

> Patrón del proyecto: `id`, `timestamps`, `softDeletes`, `created_by`, `updated_by`, `deleted_by`.

### M1 — Currículo CNEB
`2026_12_21_000001_cneb_curriculo.php`
- **Nueva** `areas_curriculares`: `nivel_id` FK, `nombre`, `codigo(50)`, `orden`, `activo`.
- **Nueva** `estandares_aprendizaje`: `capacidad_id` FK, `ciclo(10)`, `codigo(50)` nullable, `nombre`, `activo`.
- `competencias`: `curso_id` pasa a **nullable**; **nuevo** `area_curricular_id` FK nullable; **nuevo** `es_transversal` bool default `false`.
- `cursos`: **nuevo** `area_curricular_id` FK nullable (mapeo oferta ↔ área oficial).
- `capacidades`: **nuevo** `competencia_id` FK; backfill desde `programacion_competencias`; se retira `programacion_competencia_id`.
- `desempenos`: **nuevos** `grado_id` FK nullable, `edad_desde`, `edad_hasta` tinyint nullable.
- `grados`: **nuevo** `ciclo(10)` nullable.

### M2 — Planificación
`2026_12_21_000002_planificacion.php`
- **Nueva** `programaciones_anuales`: `anio_lectivo_id` FK, `grupo_id` FK, `competencia_id` FK, `periodo_id` FK nullable, `orden`, `estado` default `prevista`, auditoría + `UNIQUE(anio_lectivo_id, grupo_id, competencia_id)`.
- **Nueva** `unidades_didacticas`: `anio_lectivo_id`, `grupo_id`, `periodo_id`, `numero`, `titulo`, `situacion_significativa` text, `producto` text, `materiales` text, `fecha_inicio`, `fecha_fin`, `estado` default `borrador`, auditoría.
- **Nueva** `unidad_didactica_competencia`: `unidad_didactica_id`, `competencia_id`, `capacidad_id` nullable, `UNIQUE` de los tres.
- `sesiones_clase`: **nuevo** `unidad_didactica_id` FK nullable; **nuevos** `proposito`, `secuencia_didactica`, `estrategias`, `evaluacion` (text, nullable).
- `elementos_evaluacion`: **nuevo** `unidad_didactica_id` FK nullable (la evaluación de la unidad).

### M3 — Evaluación EBR
`2026_12_21_000003_evaluacion_ebr.php`
- **Nueva** `criterios_evaluacion`: `competencia_id` FK, `capacidad_id` FK nullable, `nombre`, `descripcion` text nullable, `activo`, auditoría.
- **Nueva** `niveles_competencia`: `periodo_id`, `grupo_id`, `estudiante_id`, `competencia_id`, `nivel_logro(2)` (`AD/A/B/C`), `conclusion_descriptiva(350)` nullable, `observaciones_generales` text nullable, `fecha_registro`, `UNIQUE(periodo_id, estudiante_id, competencia_id)`.
- `elementos_evaluacion`: **nuevo** `criterio_evaluacion_id` FK nullable; **nuevo** `evidencia` varchar nullable (producto evidenciable; separa *situación de evaluación* de *evidencia*).
- `calificaciones`: **nuevo** `valoracion` text nullable (la `nota` DECIMAL queda como escala vigesimal **interna**).

### M4 — Asistencia / alertas
`2026_12_21_000004_alertas_inasistencia.php`
- **Nueva** `alertas_inasistencia`: `estudiante_id`, `aula_id`, `anio_lectivo_id`, `dias_consecutivos`, `fecha_inicio_racha`, `fecha_ultima_asistencia`, `estado` (`activa|derivada|cerrada`), `derivado_a` nullable, `fecha_derivacion` nullable, `motivo` text nullable, `registrado_por` FK usuarios, auditoría.
- **Nuevo** índice `UNIQUE(estudiante_id, anio_lectivo_id)` para idempotencia.

### M5 — Convivencia
`2026_12_21_000005_convivencia.php`
- **Nueva** `incidentes_convivencia`: `estudiante_id`, `aula_id`, `anio_lectivo_id`, `fecha`, `categoria` (`incidente|violencia_escolar`), `tipo` (`leve|grave|muy_grave`), `descripcion` text, `lugar` nullable, `decision_docente` text nullable, `estado` (`abierto|derivado|cerrado`), `derivado_a` (`direccion|comite`) nullable, `fecha_derivacion` nullable, `motivo_derivacion` text nullable, `respuesta_derivacion` text nullable, `reportado_por` FK usuarios, auditoría.

### M6 — Tutoría
`2026_12_21_000006_tutoria.php`
- **Nueva** `plan_tutorial_aulas`: `aula_id`, `anio_lectivo_id`, `tutor_id` (usuarios), `diagnostico`, `objetivos`, `actividades`, `cronograma` (text), `estado` (`borrador|publicado`), `UNIQUE(aula_id, anio_lectivo_id)`, auditoría.
- **Nueva** `registros_tutoria`: `aula_id`, `anio_lectivo_id`, `tutor_id`, `fecha`, `tipo` (`grupal|individual`), `estudiante_id` nullable, `tema`, `descripcion` text, auditoría.
- **Nueva** `citaciones`: `estudiante_id`, `aula_id`, `anio_lectivo_id`, `apoderado_estudiante_id` nullable, `fecha`, `hora`, `lugar` nullable, `motivo` text, `estado` (`pendiente|confirmada|asistio|no_asistio`), `observaciones` text nullable, `registrado_por` FK usuarios, auditoría.

**Total: 12 tablas nuevas + 12 ajustes de columna sobre tablas existentes.**

## 3. Modelos nuevos (12)

`AreaCurricular`, `EstandarAprendizaje`, `ProgramacionAnual`, `UnidadDidactica`, `UnidadDidacticaCompetencia`, `CriterioEvaluacion`, `NivelCompetencia`, `AlertaInasistencia`, `IncidenteConvivencia`, `PlanTutorialAula`, `RegistroTutoria`, `Citacion`.
Todos extienden `BaseModel` y siguen el patrón de relaciones del proyecto.

## 4. Contrato de endpoints (25 nuevos + 2 ampliados)

Todos `POST`, `/api/docente/*`, solo `auth.session`, alcance acotado en servidor.

| Endpoint | Entrada | Salida (data) |
|---|---|---|
| `inicio` *ampliado* | — | + `alertas[]`, `periodos_por_cerrar[]`, `avisos[]` |
| `grupos` *ampliado* | — | + `es_tutor` por grupo |
| `resumen` | `grupo_id` | contadores + accesos rápidos + `es_tutor` |
| `asistencia-resumen` | `grupo_id?`, `mes`, `anio` | filas por sección/estudiante con P/T/A/J y % |
| `asistencia-avisos` | — | rachas ≥ 60 con sección y estado |
| `asistencia-aviso-derivar` | `aviso_id` | aviso actualizado + notificación a Dirección |
| `curriculo` | `grado_id?` / `grupo_id?` | árbol Nivel→Ciclo→Grado→Área→Competencia→Capacidad→{estándar, desempeño} |
| `programacion-anual` | `grupo_id` | competencias previstas del año |
| `programacion-anual-guardar` | `grupo_id`, `items[]` | transaccional (upsert + retiro de no marcadas) |
| `unidades` | `grupo_id` | unidades con competencias/capacidades/sesiones |
| `unidad-guardar` | unidad + `competencias[]` | transaccional |
| `sesiones` | `grupo_id`, `unidad_id?` | sesiones de aprendizaje |
| `sesion-guardar` | sesión | upsert validando grupo propio |
| `evaluacion-registro` | `grupo_id`, `periodo_id` | criterios + evidencias + valoraciones (auxiliar) |
| `evaluacion-evidencia-guardar` | evidencia | upsert |
| `evaluacion-valoracion-guardar` | `elemento_evaluacion_id`, `items[]` | transaccional |
| `evaluacion-notas` | `grupo_id`, `periodo_id` | estudiantes × competencias con nivel/conclusión |
| `evaluacion-nivel-guardar` | `grupo_id`, `periodo_id`, `items[]` | transaccional; valida `AD/A/B/C` y ≤350 |
| `informe-periodo` | `grupo_id`, `periodo_id` | niveles + conclusiones + situación final (sin transversales) |
| `criterios` | `competencia_id` | criterios de la competencia |
| `criterio-guardar` | criterio | upsert |
| `convivencia-listar` | `aula_id?`, `estado?`, `categoria?` | incidentes del alcance propio |
| `convivencia-guardar` | incidente | upsert validando roster propio |
| `convivencia-derivar` | `incidente_id`, `derivado_a`, `motivo_derivacion` | transaccional + notificación |
| `tutoria-pta` / `tutoria-pta-guardar` | `aula_id` / PTA | lectura / upsert (exige cargo Tutor) |
| `tutoria-registros` / `tutoria-registro-guardar` | `aula_id` / registro | lista / upsert (exige cargo Tutor) |
| `citaciones` / `citacion-guardar` / `citacion-estado` | `aula_id` / citación / `estado` | lista / upsert / cambio de estado (exige cargo Tutor) |

## 5. Seeders

| Seeder | Cambio |
|---|---|
| `MenuSeeder` | 6 raíces: `Hoy(7)`, `Mis Secciones(8)`, `Asistencia(9)`, `Planificación(10)`, `Evaluación(11)`, `Convivencia(12)` |
| `MenuRolSeeder` | rol `docente` → `$ver(['Hoy','Mis Secciones','Asistencia','Planificación','Evaluación','Convivencia'])` |
| `PortalDocenteSeeder` | mismas 6 raíces + cargo Tutor asignado al aula 1 + PTA, un incidente y una citación de prueba |
| `CargoSeeder` | + `Tutor` |
| **Nuevo** `CurriculoCnebSeeder` | `areas_curriculares` (8 primaria + 10 secundaria, citadas en EMAE §01) + `grados.ciclo` (III-VI/VII, RM 281-2016) + **2 competencias transversales** verbatim de EMAE §01 con `es_transversal = true`. **No** se siembran competencias/capacidades/estándares/desempeños de áreas: catálogo oficial pendiente de importación (EMAE §09). |

## 6. Impacto en frontend existente

| Archivo | Cambio |
|---|---|
| `src/app/pageRegistry.tsx` | +3 rutas (`/docente/planificacion`, `/docente/evaluacion`, `/docente/convivencia`) |
| `src/features/docente-portal/*` | `HoyPage` ampliado; `GruposPage` → pestañas Estudiantes/Resumen/Tutoría; `AsistenciaPage` → **Tomar lista / Resumen del mes / Avisos a Dirección** (mapa aprobado en `spec.md` §3) |
| **Nuevas** `PlanificacionPage.tsx`, `EvaluacionPage.tsx`, `ConvivenciaPage.tsx` | con `TabNavigation` (patrón existente) |
| `src/features/shared/api.ts` (`docenteApi`) | +25 métodos + tipos |
| `src/components/layout/Navbar.tsx` | nuevos `docenteTab` por ruta |
| `src/features/capacidad/config.ts` | ✅ selector `programacion_competencia`→`competencia` + campos `nombre_capacidad` (aprobado 21/12) |
| `src/features/competencia/config.ts` | ✅ campos `nombre_competencia` (aprobado 21/12). **Pendiente de aprobación:** selector `area_curricular_id` para crear competencias CNEB desde el admin |
| `src/app/MenuRoute.tsx` / `firstAllowedRuta` | verificar que la home del docente caiga en `/docente/hoy` |

**No se toca** `Sidebar.tsx` (el menú se pinta desde el backend) salvo verificación de la home.

## 7. Orden de ejecución y verificación

1. Backend: M1→M6 (migraciones) + modelos → `php artisan migrate` en `cramerdata`.
2. Seeders (menús, cargo Tutor, currículo) → `php artisan db:seed --class=...`.
3. Controladores `/api/docente/*` + rutas → `php artisan route:list --path=docente` y `php -l` de cada archivo.
4. Prueba HTTP con token del docente de prueba (alcance: 404/403 para registros ajenos).
5. Frontend: api/tipos → páginas por módulo → `npx tsc -b`, `npm run lint`, `npm run build`.
6. Actualizar `tasks.md` con evidencias.

## 8. Fuera de alcance

- Importación del catálogo CNEB completo (competencias, capacidades, estándares, desempeños por área).
- Integración real con SIAGIE/SíseVe (solo exportación/registro local).
- Módulos de Tesorería, actas y cierre de año (Dirección).
- Corrección del endpoint roto `/tesoreria/cliente` (hallazgo, requiere decisión del usuario).
- Rediseño visual: se reutiliza la UI monochrome existente.
