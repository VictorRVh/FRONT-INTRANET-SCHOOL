# Tasks — Transformación de la Intranet Cramer

> Índice maestro. El detalle ejecutable está en `backlog/`. Nada de esta lista está implementado por haber sido documentado.

## Leyenda de estado

- `[ ]` pendiente.
- `[~]` en análisis o especificación.
- `[x]` completado con evidencia enlazada.
- `[!]` bloqueado por decisión o dependencia.

## Fase 0 — Contención y fundamentos [P0]

- [~] Resolver escalada de privilegios en usuarios/roles. → `backlog/01-identidad-seguridad.md`
- [~] Separar notificaciones propias de administración global y validar propietario. → mismo archivo
- [ ] Definir catálogo de capacidades + alcances + estados por proceso.
- [ ] Definir vínculo apoderado–estudiante y denegación por defecto.
- [x] Resolver identidad cuenta–perfil y personas con múltiples roles. **[DECISIÓN]** (rol activo seleccionable; implementación pendiente)
- [ ] Inventariar rutas/menús/componentes/contratos reales y actualizar memorias.
- [x] Resolver matrícula anual, grupos con vigencia y sesión común. **[DECISIÓN]** (matrícula anual; implementación pendiente)
- [x] Definir transacciones y tratamiento no destructivo de historia/finanzas. **[DECISIÓN]** (reversa/reapertura auditada; implementación pendiente)
- [ ] Crear escenario de datos y pruebas de acceso cruzado.

**Puerta:** `G0` de `plan.md` y pruebas 1–20 de `07-seguridad-y-cumplimiento.md` consideradas.

## Fase 1 — Base transversal [P0/P1]

- [ ] Contexto académico y rol/dependiente activo.
- [ ] Manifiesto de rutas, fichas enlazables y breadcrumbs de entidad.
- [ ] Navegación por rol y retiro de catálogos/técnicos del flujo principal.
- [ ] Selectores remotos, contextuales, dependientes y con alcance.
- [ ] Catálogos controlados para estados/tipos.
- [ ] Componentes estructurales para ficha, proceso, planilla y dashboard.
- [ ] Persistencia de filtros/contexto y protección de cambios.
- [ ] Manejo uniforme de conflictos, auditoría e idempotencia.
- [ ] Actualizar protocolo de contratos y definición de terminado.

## Fase 2 — Personas y matrícula [P1]

- [ ] Ficha integral del estudiante.
- [ ] Vínculos familiares con parentesco/vigencia/autorizaciones.
- [ ] Expediente y búsqueda/creación sin duplicados.
- [ ] Asistente de matrícula con cascadas y vacantes.
- [ ] Revisión y confirmación transaccional.
- [ ] Obligaciones iniciales y constancia.
- [ ] Traslado, retiro, reactivación y movimientos append-only.
- [ ] Dashboard de secretaría y bandejas operativas.

## Fase 3 — Docentes y horarios [P1]

- [ ] Asignaciones por año/vigencia y tutoría.
- [ ] Disponibilidad y carga lectiva.
- [ ] Constructor semanal borrador.
- [ ] Detección de cruces y validaciones contextuales.
- [ ] Versiones, publicación y reemplazo.
- [ ] Consulta por aula/docente/estudiante/apoderado.
- [ ] Reportes de carga y conflictos.

## Fase 4 — Sesiones y asistencia [P1]

- [ ] Sesión común derivada del horario.
- [ ] Planilla con roster precargado.
- [ ] Estados, tardanza y justificación.
- [ ] Guardado masivo, cierre y reapertura.
- [ ] Correcciones auditadas y alertas.
- [ ] Reportes diarios y acumulados.
- [ ] Dashboard docente con sesiones y pendientes.

## Fase 5 — Evaluación EBR [P1]

- [ ] Currículo y coherencia de competencias por curso/nivel.
- [ ] Programación y evidencias coherentes.
- [ ] Escalas y reglas por nivel. **[DECISIÓN]**
- [ ] Libreta por grupo/periodo con roster.
- [ ] Agregación y validaciones de dominio.
- [ ] Borrador/publicación/cierre/reapertura.
- [ ] Historial de cambios.
- [ ] Libretas/consolidados y portales.

## Fase 6 — Aula virtual [P1/P2]

- [ ] Recursos y archivos reales seguros.
- [ ] Tareas con audiencia, fechas y publicación.
- [ ] Entrega del estudiante y versiones.
- [ ] Bandeja de revisión y retroalimentación.
- [ ] Vinculación con evaluación.
- [ ] Notificaciones de eventos reales.
- [ ] Exámenes completos solo después del núcleo estable. **[P2]**

## Fase 7 — Tesorería [P1]

- [ ] Tarifas/cronograma y generación de obligaciones.
- [ ] Estado de cuenta con saldos.
- [ ] Cobro transaccional con múltiples obligaciones.
- [ ] Pagos parciales, excedentes y duplicados. **[DECISIÓN]**
- [ ] Comprobantes y correlativos.
- [ ] Anulación/reversa y auditoría.
- [ ] Caja, arqueo y conciliación. **[DECISIÓN]**
- [ ] Dashboard y reportes financieros.

## Fase 8 — Comunicación, reportes y operación [P2]

- [ ] Comunicados con audiencias y adjuntos.
- [ ] Programación, entrega, lectura y métricas.
- [ ] Plantillas de eventos académicos/financieros.
- [ ] Reportes académicos y financieros con alcance.
- [ ] Exportaciones PDF/Excel autorizadas.
- [ ] Observabilidad, rendimiento, respaldo y restauración.
- [ ] Pruebas E2E, accesibilidad y usabilidad con usuarios.
- [ ] Revisión final de seguridad y preparación de producción.

## Inventario del backlog detallado

| Archivo | Prefijo | Tareas |
|---|---|---|
| `backlog/00-fundamentos.md` | FND | 31 |
| `backlog/01-identidad-seguridad.md` | SEG | 36 |
| `backlog/02-navegacion-ux.md` | UX | 36 |
| `backlog/03-personas-matricula.md` | MAT | 36 |
| `backlog/04-docentes-horarios.md` | HOR | 35 |
| `backlog/05-asistencia.md` | ASI | 30 |
| `backlog/06-evaluacion.md` | EVA | 36 |
| `backlog/07-aula-virtual.md` | AV | 32 |
| `backlog/08-tesoreria.md` | TES | 34 |
| `backlog/09-comunicacion-reportes.md` | COM / REP | 20 + 20 |
| `backlog/10-calidad-operacion.md` | CAL | 36 |
| **Total** | | **382** |

> Los 382 ítems son trabajo pendiente documentado, no funcionalidad implementada. Ninguna tarea debe marcarse como completada sin evidencia y sin cerrar sus dependencias.

## Uso del backlog detallado

Cada archivo contiene tareas con ID, prioridad, dependencia y criterio de aceptación. No cambiar IDs: se usan para trazabilidad. Al completar una tarea, registrar fecha, cambios realizados, comandos/pruebas y documentos actualizados.
