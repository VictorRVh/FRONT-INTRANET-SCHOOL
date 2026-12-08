# Plan de transformación — Intranet Colegio Cramer

> Este documento ordena el trabajo. No autoriza por sí mismo cambios de código, base de datos o contratos.

## 1. Estrategia

Se adopta una transformación por **vertical slices**: cada entrega conecta contexto, autorización, reglas de dominio, API, interfaz, navegación y pruebas de un proceso completo. No se construyen primero todas las tablas y después todas las pantallas.

## 2. Puertas de calidad

Una fase no se considera terminada hasta cumplir su puerta:

- **G0 — Seguridad:** sin escalada de privilegios ni acceso cruzado; alcance comprobado en API.
- **G1 — Dominio:** invariantes temporales y relacionales verificadas; decisiones abiertas resueltas.
- **G2 — Proceso:** el usuario completa la tarea sin IDs, sin cambiar de módulo para integrar datos y sin estados de texto libre.
- **G3 — Calidad:** vacío/carga/error/incompleto/éxito, accesibilidad, responsive y pruebas negativas incluidas.
- **G4 — Operación:** auditoría, exportación o soporte necesario, documentación actualizada y despliegue reversible.

## 3. Fases

### Fase 0 — Contención y decisiones

**Objetivo:** impedir riesgos y fijar fundamentos antes de ampliar funciones.

- Cerrar escalada de privilegios y propiedad de notificaciones.
- Separar autoservicio de administración global.
- Definir RBAC + alcance por registro.
- Resolver identidad cuenta–perfil y apoderado–dependientes.
- Resolver matrícula anual, vigencia de grupos y conexión sesión–horario.
- Inventariar rutas, menús, componentes y contratos reales.
- Actualizar memorias desactualizadas.

**Salida:** G0 + decisiones de `06-modelo-datos-y-reglas.md` resueltas.

### Fase 1 — Núcleo transversal

**Objetivo:** crear la base que todos los procesos reutilizan.

- Contexto de año/periodo y selección de rol activo si aplica.
- Navegación por rol y manifiesto de rutas.
- Selectores relacionales buscables con alcance.
- Catálogos controlados y reglas de controles UX.
- Fichas de entidad y deep links.
- Transacciones, auditoría y manejo uniforme de conflictos.
- Escenario mínimo de datos de prueba.

**Salida:** G1 + G2 en un proceso piloto.

### Fase 2 — Personas y matrícula

**Objetivo:** primer flujo escolar completo.

- Ficha del estudiante y relación con apoderados.
- Expediente, búsqueda/creación y vacantes.
- Matrícula anual, revisión y confirmación transaccional.
- Generación de obligaciones y constancia.
- Traslado, retiro e historial append-only.

**Salida:** matrícula de extremo a extremo con permisos, auditoría y pruebas.

### Fase 3 — Docentes, asignaciones y horarios

**Objetivo:** planificación académica coherente.

- Asignaciones por año/periodo y tutoría.
- Disponibilidad y carga lectiva.
- Constructor semanal por aula/docente.
- Detección de conflictos y versiones.
- Publicación y consulta por rol.

**Salida:** horario publicado sin cruces y usable por docentes/estudiantes.

### Fase 4 — Sesiones y asistencia

**Objetivo:** operación diaria.

- Sesión derivada del horario y calendario.
- Planilla precargada desde matrícula.
- Presente/ausente/tardanza/justificación.
- Cierre, reapertura y correcciones auditadas.
- Alertas y reportes básicos.

**Salida:** docente toma asistencia de su grupo sin acceso a grupos ajenos.

### Fase 5 — Evaluación EBR

**Objetivo:** evaluar y publicar con reglas por nivel.

- Currículo y competencias coherentes por curso.
- Evidencias/elementos dentro de la misma rama.
- Libreta editable por grupo/periodo.
- Escala, validación, agregación y cierre.
- Historial de cambios y portal de consulta.

**Salida:** calificaciones consistentes, cerradas y consultables por los autorizados.

### Fase 6 — Aula virtual

**Objetivo:** actividades conectadas al grupo y evaluación.

- Recursos y archivos reales.
- Tareas, destinatarios y entregas.
- Revisión, retroalimentación y calificación.
- Exámenes solo después del flujo básico estable.

**Salida:** tarea completa desde publicación hasta revisión y consulta.

### Fase 7 — Tesorería

**Objetivo:** operación financiera consistente.

- Tarifas y cronograma de obligaciones.
- Estado de cuenta.
- Cobro transaccional con aplicaciones y saldos.
- Comprobante, anulación/reversa y caja.
- Reportes y conciliación.

**Salida:** cobro coherente con documento, saldo y auditoría.

### Fase 8 — Comunicación, reportes y endurecimiento

**Objetivo:** operación institucional completa.

- Comunicados con audiencias y lectura.
- Notificaciones derivadas de eventos reales.
- Reportes académicos/financieros con alcance.
- Exportaciones, observabilidad, rendimiento y respaldo.
- Pruebas de regresión y preparación de producción.

## 4. Orden de ejecución para IAs

1. Elegir una sola tarea del backlog cuya dependencia esté cerrada.
2. Leer los documentos indicados en su fila.
3. Redactar o actualizar spec del proceso antes de programar.
4. Confirmar contratos y decisiones abiertas.
5. Implementar solo si el usuario lo autoriza.
6. Probar casos positivos y negativos, especialmente acceso cruzado.
7. Actualizar evidencia y documentación.

## 5. Regla de alcance

**[IMPORTANTE]** No iniciar Fase 2–8 creando interfaces sobre el modelo actual si la fase requiere corregir invariantes o autorización. Primero se resuelve el dominio mínimo de ese slice, se migra de forma reversible y luego se conecta la experiencia.
