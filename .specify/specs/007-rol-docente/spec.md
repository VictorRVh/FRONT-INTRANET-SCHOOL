# Especificación: Portal del Rol Docente (6 secciones)

**Iteración:** 007 · **Fuente de requerimientos:** solicitud del usuario (21/12/2026, lógica completa del Rol Docente) · **Arquitectura rectora:** `.specify/specs/004-arquitectura-intranet-cramer/EMAE.md` §10.4 · **Protocolo UX:** `.specify/memory/ux-spec-protocol.md`

---

## 1. Alcance, Modelo Mental y Pareto

**Tarea única:** el docente abre la intranet y trabaja **solo lo suyo** — sus secciones, su asistencia, su planificación, su evaluación y su convivencia — sin ver ni poder alcanzar los módulos administrativos.

**Modelo mental (Ley de Jakob):** el docente piensa en **secciones** (grado + sección + área), no en tablas. Por eso el sidebar usa el término oficial EBR/SIAGIE **"sección"** y no "grupo"; `grupos` permanece como nombre técnico interno de la base.

**Ley de Miller / sidebar de 6:** exactamente 6 raíces (7 ± 2). Las subpestañas de cada sección (3 a 4) son **divulgación progresiva**: están dentro de la sección, no compiten en la barra principal.

**Pareto:** el 20 % del trabajo diario es *Hoy → asistencia → evaluación pendiente*; eso ocupa las tres primeras posiciones (efecto de posición serial: primacía en lo más crítico). Planificación y Convivencia quedan al final por ser semanal/no diario.

**Lo que se relega/oculta (Tesler: la complejidad la asume el sistema):**

| Oculto para el docente | Mecanismo (no es ocultar botón, es alcance en servidor) |
|---|---|
| Institución, Administración, Académico, Tesorería | Sin filas en `menu_rol` para el rol `docente` |
| Aprobación de actas y cierre de año SIAGIE | Exclusivo Dirección: no existe endpoint docente que lo ejecute |
| Datos financieros, deudas, pagos (Ley 27665) | El roster docente **no** incluye `obligaciones_pago` ni `pagos` |
| Evaluación de otros docentes / secciones ajenas | Todo endpoint `/api/docente/*` acota por `grupos.docente_id` |

**Nota de arquitectura (EMAE §10.4):** ocultar no basta; la API y las consultas devuelven **solo** el alcance propio. El patrón ya probado en Fase A se extiende a los módulos nuevos.

---

## 2. Maquetación Estructural (diagrama en bloques ASCII)

```text
SIDEBAR (6 raíces, pintadas desde menus[] de /usuario/me)
┌──────────────────────────────────────────────┐
│ 1 Hoy            /docente/hoy                │  ← Primacía: lo de hoy
│ 2 Mis Secciones  /docente/grupos             │
│ 3 Asistencia     /docente/asistencia         │
│ 4 Planificación  /docente/planificacion      │
│ 5 Evaluación     /docente/evaluacion         │
│ 6 Convivencia    /docente/convivencia        │
└──────────────────────────────────────────────┘

1 HOY ─────────────────────────────────────────
[ Sesiones de hoy ] [ Pendientes ] [ Alertas ]
   · clases del día con acción directa "Registrar"
   · asistencia pendiente · entregas por revisar
   · periodos por cerrar · avisos de Dirección · inasistencia prolongada

2 MIS SECCIONES ─────────────── (selector de sección arriba)
[ Estudiantes ] [ Resumen ] [ Tutoría* ]        *solo si cargo Tutor en el aula
   Estudiantes: nómina solo lectura (sin datos financieros)
   Resumen:     accesos rápidos → asistencia · planificación · evaluación
   Tutoría:     PTA · registro grupal/individual · citaciones a familias

3 ASISTENCIA ────────────────── (selector de sección)
[ Tomar lista ] [ Resumen del mes ] [ Avisos a Dirección ]
   Tomar lista:        por sección + clase + fecha (existente)
   Resumen del mes:    historial mensual por sección (insumo SIAGIE)
   Avisos a Dirección: racha ≥ 60 días sin asistir → derivar a Dirección

4 PLANIFICACIÓN ─────────────── (selector de sección)
[ Qué enseño ] [ Plan del año ] [ Unidades ] [ Clases ]
   Qué enseño (solo lectura):
     Nivel/Ciclo/Grado → Área Curricular → Competencia
       → Capacidades + Estándar (por ciclo) + Desempeño (por grado/edad)
   Plan del año: competencias previstas para el año (horizonte año escolar)
   Unidades: situación significativa, competencias/capacidades,
       producto, secuencia de clases, evaluación con instrumentos, materiales
   Clases: propósito, secuencia didáctica, estrategias, evaluación

5 EVALUACIÓN ────────────────── (selector de sección + periodo)
[ Notas internas ] [ Notas por competencia ] [ Informe del periodo ]
   Cadena respetada, sin equivalencias:
     Competencia → Criterio → Situación de evaluación → Evidencia
       → Instrumento → Valoración → Conclusión descriptiva → Nivel de logro
   Notas internas (del docente): criterios, evidencias, valoraciones,
       instrumentos; escala vigesimal SOLO aquí, con captura manual del nivel
       AD/A/B/C (umbrales de conversión: pendientes de confirmar)
   Notas por competencia (oficial): estudiante × competencia × periodo,
       escala AD/A/B/C, sin promedio entre periodos, conclusión ≤ 350 caracteres
   Informe del periodo: cierre de periodo → niveles + conclusiones a familias

6 CONVIVENCIA ───────────────── (selector de sección)
[ Faltas leves ] [ Reportar caso ]
   Faltas leves:  registro y decisión directa del docente
   Reportar caso: faltas graves/muy graves o vulneración de derechos
                 → derivación a Dirección / Comité
   Distinción obligatoria: incidente disciplinario ≠ caso de violencia escolar
                 (los de violencia se derivan para Libro de Incidencias / SíseVe)
```

**Dónde se aplicó cada ley:**
- **Proximidad:** dentro de cada sección, el selector de sección queda junto a sus pestañas; las acciones de una fila viven con la fila.
- **Región Común:** cada pestaña es un contenedor cerrado e independiente; no se mezclan bloques de módulos distintos en una vista.
- **Similitud:** las 6 secciones repiten la misma estructura interna (cabecera de contexto → pestañas → tabla/lista → estados).
- **Conectividad Uniforme:** la cadena evaluativa y la curricular se muestran en línea secuencial, nunca como listas paralelas sueltas.
- **Prägnanz:** pestañas en orden fijo y predecible; sin distribuciones arbitrarias.
- **Chunking:** bloques de 3 a 5 elementos (p. ej. Hoy = sesiones / pendientes / alertas).

---

## 3. Inventario de Bloques, Jerarquía y Decisiones

### Bloque global (compartido por las 6 secciones)

| Zona | Contenido | Regla |
|---|---|---|
| Contexto | Nombre de la sección (grado + sección + área) y periodo/año activo | Se hereda de la selección; no se vuelve a pedir (Memoria de Trabajo) |
| Pestañas | 3 a 4 por sección | Máx. 4 (Miller); orden fijo |
| Acción primaria | Una por pantalla | Von Restorff + Fitts: al inicio del flujo de lectura |
| Acciones destructivas | Derivar, anular, cerrar | Separadas y alejadas de la acción primaria |

### 1 Hoy

| Bloque | Contenido | Jerarquía |
|---|---|---|
| Sesiones de hoy | Hora, área, sección, estado de asistencia + acción "Registrar" | Principal (primacía) |
| Pendientes | Asistencia pendiente, entregas por revisar, secciones asignadas | Secundario |
| Alertas | Periodos por cerrar, avisos de Dirección, inasistencia prolongada | Aislado (Von Restorff: dato crítico) |

**Sesgo cognitivo cuidado:** anclaje en "lo de hoy" (fecha visible) y valor por defecto = primera sesión sin registrar.

### 2 Mis Secciones

| Pestaña | Bloques | Decisión |
|---|---|---|
| Estudiantes | Nómina: apellido/nombre, DNI, código | **Sin** columna ni dato de pago/deuda (Ley 27665) |
| Resumen | 4 accesos rápidos: asistencia, planificación, evaluación, convivencia + contadores | Pareto: lo que más se usa queda a la vista; el detalle va en su módulo |
| Tutoría | PTA (estado y edición), registros de tutoría, citaciones | **Condicional:** solo si `asignaciones_personal_aula` tiene cargo `Tutor` en el aula del grupo |

### 3 Asistencia

| Pestaña | Bloques | Decisión |
|---|---|---|
| Tomar lista | Selector de sección → clase del día → lista con estados | Acción primaria: "Guardar asistencia" (transaccional) |
| Resumen del mes | Mes → tabla por sección: clases, presentes, tardanzas, ausentes, justificados, % asistencia | Solo lectura; insumo SIAGIE |
| Avisos a Dirección | Estudiantes con racha ≥ 60 días, sección, fecha de última asistencia, estado | Acción "Derivar a Dirección" (destructiva, aislada) |

### 4 Planificación

| Pestaña | Bloques | Decisión |
|---|---|---|
| Qué enseño | Árbol Nivel/Ciclo/Grado → Área → Competencia → Capacidades + Estándar + Desempeño | **Solo lectura**: es catálogo oficial, el docente no lo edita |
| Plan del año | Lista de competencias previstas para el año en la sección, con periodo previsto y orden | Horizonte año escolar; no confundir con bimestre |
| Unidades | Ficha: situación significativa, competencias/capacidades, producto, secuencia de clases, evaluación (instrumentos), materiales | Horizonte semanas/bimestre |
| Clases | Propósito, secuencia didáctica, estrategias, evaluación, fecha, orden | Horizonte una clase; ligadas a su unidad |

**Separación obligatoria:** elementos curriculares oficiales (Qué enseño, pestaña 1) **nunca** se mezclan con instrumentos de planificación del docente (pestañas 2-4).

### 5 Evaluación

| Pestaña | Bloques | Decisión |
|---|---|---|
| Notas internas | Criterios · Situación de evaluación/evidencia · Instrumento · Valoración por estudiante (nota vigesimal 0-20 opcional) | **Interno**: la escala vigesimal vive solo aquí; el nivel `AD/A/B/C` se captura (umbrales de conversión pendientes). Jamás sale en salidas oficiales ni SIAGIE |
| Notas por competencia | Registro estudiante × competencia × periodo: nivel `AD/A/B/C`, conclusión descriptiva (≤350), observaciones generales (campo aparte) | Escala oficial única; **sin** numéricas; **sin** promedio entre periodos |
| Informe del periodo | Cierre de periodo: niveles por competencia + conclusiones + situación final `PRO/PER/RR` | Transversales **excluidas** del cálculo; salida para familias |

### 6 Convivencia

| Pestaña | Bloques | Decisión |
|---|---|---|
| Faltas leves | Registro: estudiante, fecha, descripción, decisión del docente | Cierre directo del docente (sin derivación) |
| Reportar caso | Incidentes graves/muy graves o vulneración → destino (Dirección/Comité), motivo, estado | Dato crítico aislado; derivación = acción destructiva/irreversible |

**Distinción obligatoria:** `categoria = incidente` (disciplinario) ≠ `categoria = violencia_escolar` (requiere derivación para Libro de Incidencias y SíseVe por el responsable correspondiente).

### Mapa de nombres (UX Writing) — aprobado por el usuario el 21/12/2026

Regla: **la interfaz habla como el docente, no como la tabla**. Sin jerga de oficina ("planilla", "consolidado", "planilla de trabajo") ni nombres de esquema.

| Sección | Etiqueta aprobada | Nombre anterior | Notas |
|---|---|---|---|
| Asistencia | **Tomar lista** | Planilla / Planilla diaria | acción, no objeto |
| Asistencia | **Resumen del mes** | Historial / Consolidado mensual | absorbe el historial diario (3 pestañas, no 4) |
| Asistencia | **Avisos a Dirección** | Alertas | racha ≥ 60 días → derivar |
| Mis Secciones | *sin cambio* | Estudiantes · Resumen · Tutoría | ya hablan claro |
| Planificación | **Qué enseño** | Currículo CNEB | solo lectura, catálogo oficial |
| Planificación | **Plan del año** | Programación Anual | horizonte año escolar |
| Planificación | **Unidades** | Unidades Didácticas | así se le dice en el aula |
| Planificación | **Clases** | Sesiones / Sesiones de Aprendizaje | "sesión" es palabra ambigua |
| Evaluación | **Notas internas** | Registro Auxiliar | vigesimal = trabajo del docente |
| Evaluación | **Notas por competencia** | Calificación por Competencia | registro oficial |
| Evaluación | **Informe del periodo** | Informe de Progreso | cierre por periodo |
| Convivencia | **Faltas leves** | *sin cambio* | — |
| Convivencia | **Reportar caso** | Alertas y derivaciones | — |

**Textos de apoyo aprobados:** "Elige una clase para tomar lista" · "Todavía no has registrado la asistencia" · cabecera de la sección "Asistencia de tus clases".

**Alcance del renombre (aprobado):** UI + endpoint + código. Ruta `POST /docente/asistencia-planilla` → **`/docente/asistencia-dia`**; método `asistenciaPlanilla` → **`asistenciaDia`**; tipo TS `Planilla` → **`AsistenciaDia`**; seeder `crearPlanillaPrevia` → **`crearAsistenciaPrevia`**. **Ninguna tabla de la BD usa la palabra "planilla"** (`asistencia_sesiones` / `asistencia_detalles` se conservan).

---

## 4. Contrato de Flujo, Estados y Robustez

### 4.1 Estados (los 5 obligatorios, en todas las secciones)

| Estado | Comportamiento |
|---|---|
| **Vacío / Primer uso** | Mensaje + una acción que guía ("Elige una clase para tomar lista"). Sin páginas de ayuda (Paradoja del Usuario Activo). |
| **Carga / Transición** | Esqueleto o indicador en el bloque afectado; nunca pantalla congelada (Umbral de Doherty, <400 ms de feedback). |
| **Entrada / Error** | Validación flexible en entrada, salida estricta y uniforme (Ley de Postel). Errores 422 por campo con `errors`; 403 = vista "sin permiso" sin fugas. |
| **Incompleto / En Progreso** | Pendientes visibles: borradores, niveles sin registrar, asistencias faltantes (Zeigarnik). |
| **Final / Cierre** | Confirmación inequívoca + qué sigue (Pico-Fin). Ej.: "Nivel guardado. Quedan 3 competencias por registrar." |

### 4.2 Reglas de negocio innegociables (verificables)

| ID | Regla | Fuente |
|---|---|---|
| RN-01 | Escala oficial única en salida: `AD / A / B / C`. **Prohibido** numérico en lo oficial. | RVM 094-2020 / 048-2024 · EMAE §01 |
| RN-02 | Registro por `estudiante × competencia × periodo`; **nunca** nota única por área. | Usuario · EMAE §08 |
| RN-03 | **No promediar** niveles entre periodos: el nivel anual consignado es el del **último periodo trabajado**. | EMAE §01 |
| RN-04 | Conclusión descriptiva **máx. 350 caracteres** (compatibilidad SIAGIE). | Usuario |
| RN-05 | Observaciones generales en **campo separado** de la conclusión descriptiva. | Usuario |
| RN-06 | Competencias **transversales excluidas** del cálculo de situación final (`PRO/PER/RR`). | Usuario · EMAE §01 |
| RN-07 | Escala vigesimal (0-20) **solo** en Notas internas; el nivel `AD/A/B/C` se captura directamente (umbrales de conversión vigesimal→literal **pendientes de confirmar**, no se inventan). Jamás en salidas oficiales ni SIAGIE. | Usuario · EMAE §01 |
| RN-08 | Alerta de inasistencia: **60 días consecutivos** sin asistir ni contacto → aviso; el retiro lo decide el Director. | Usuario |
| RN-09 | La evaluación y los datos académicos **no dependen** de estados de pago (Ley 27665). | Usuario · EMAE §02 |
| RN-10 | El docente **no** aprueba actas ni cierra el año en SIAGIE (exclusivo Dirección). | Usuario · EMAE §02 |
| RN-11 | Toda escritura del portal valida el alcance: registro ∈ secciones del docente (`grupos.docente_id`) o aula tutelada. | EMAE §05 |
| RN-12 | Tutoría visible **solo** si el docente tiene cargo `Tutor` en el aula del grupo (`asignaciones_personal_aula`). | Usuario · EMAE §10.4 ("es una asignación, no otro rol") |
| RN-13 | Incidente disciplinario ≠ caso de violencia escolar: los segundos **requieren** derivación. | Usuario |
| RN-14 | Cierre anual = último nivel registrado; al terminar el año todas las competencias previstas deben tener nivel. | EMAE §01 |

### 4.3 Flujo por sección (transacciones)

- **Asistencia guardar:** roster validado contra el aula → una sola transacción (ya existente, se conserva).
- **Calificación por competencia:** validación de escala (`in:AD,A,B,C`) + longitud ≤350 + que la competencia esté programada en la sección → `updateOrCreate` por (periodo, estudiante, competencia) → sin promedios.
- **Convivencia derivar:** cambio de estado en transacción + `notificación` a Dirección; sin borrado (historial preservado).
- **Tutoría/citaciones:** validación de cargo Tutor antes de escribir (403 si no es tutor del aula).
- **Idempotencia:** guardar asistencia / niveles / PTA re-ejecutados no duplican filas (claves únicas o `updateOrCreate`).

### 4.4 Contrato con el backend

- Todas las rutas son `POST` bajo `/api/docente/*`, con envelope `{ success, message, data }` y Bearer.
- **Sin `menu.permission`**: el alcance lo acota el servidor por `grupos.docente_id` / `asignaciones_personal_aula` (patrón Fase A verificado).
- Errores: `401` sesión · `403` no es tutor/no tiene alcance · `404` registro ajeno · `422` validación.

---

## 5. Checklist de Auditoría Teórica

- [x] **Carga cognitiva:** 6 raíces (Miller) y 3-4 pestañas por sección; ninguna pantalla muestra más de una acción primaria.
- [x] **Sobrecarga de elección:** no hay listas largas de acciones; cada pestaña presenta una tarea con principio y fin (Parkinson).
- [x] **Atención selectiva:** todo lo que no es del docente (institución, tesorería, actas, SIAGIE) ni siquiera aparece en su menú.
- [x] **Modelo mental:** "sección" (EBR) en la interfaz, `grupos` solo como nombre técnico; nada expone el esquema de la BD.
- [x] **Memoria de trabajo:** el contexto de sección/periodo se hereda entre pestañas; no se pide dos veces.
- [x] **Ley de Tesler:** cálculos (rachas, % asistencia, conversión vigesimal→literal, exclusión de transversales) los asume el backend.
- [x] **Von Restorff:** los avisos y derivaciones quedan en bloque aislado, distintos de las filas normales.
- [x] **Paradoja del Usuario Activo:** estados vacíos con la acción siguiente, sin páginas de ayuda.
- [x] **Robustez:** los 5 estados definidos en 4.1 para cada sección; 403/404/422 sin fuga de datos.
