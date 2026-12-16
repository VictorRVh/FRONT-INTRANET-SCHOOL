# 04 — Flujos funcionales conectados

> **Anexo histórico.** La fuente rectora es `EMAE.md`; las propuestas concretas de corrección, tesorería, aula virtual y rol docente están en su sección 10. Si existe una diferencia, prevalece el EMAE.
>
> Cada flujo es una unidad de negocio. Los nombres de acciones son conceptuales, no contratos API aprobados.

## 1. Estudiante y familia

### Objetivo

Mantener una ficha única del estudiante y sus vínculos autorizados.

### Flujo

1. Buscar por nombre, DNI o código.
2. Abrir ficha y revisar identidad, contacto y estado.
3. Gestionar apoderados: seleccionar persona existente o iniciar alta.
4. Definir parentesco, titularidad, contacto de emergencia y permisos de consulta.
5. Revisar matrícula, movimientos, documentos y demás pestañas autorizadas.

### Reglas

- Un estudiante puede tener varios apoderados y un apoderado varios estudiantes.
- El vínculo tiene vigencia y no se deduce del pago.
- La cuenta de apoderado solo accede a dependientes vinculados.
- Datos duplicados entre usuario y perfil tienen una fuente de verdad definida.
- Cambios de vínculo sensibles quedan auditados.

### Cierre

La ficha confirma el estado y permite continuar a matrícula, documentos o comunicación sin volver a buscar a la persona.

## 2. Admisión y matrícula

### Precondiciones

Año operativo, estructura académica activa, actor con capacidad y aulas con capacidad configurada.

### Flujo guiado

1. **Estudiante:** buscar existente o registrar nuevo sin duplicar por documento.
2. **Familia:** revisar o vincular apoderados y contactos.
3. **Ubicación:** seleccionar nivel → grado → sección/aula elegible.
4. **Expediente:** revisar documentos y datos obligatorios según reglas del colegio.
5. **Condiciones:** vacantes, periodo, tarifa/cronograma y descuentos autorizados.
6. **Revisión:** mostrar resumen completo y advertencias.
7. **Confirmación:** crear/actualizar en una transacción matrícula, movimiento inicial, vínculos y obligaciones previstas.
8. **Cierre:** mostrar matrícula confirmada, constancia y siguiente acción.

### Reglas

- Una matrícula anual activa por estudiante y año.
- No superar vacantes sin autorización y motivo.
- No duplicar obligaciones al reintentar.
- Un fallo no deja estudiante matriculado a medias ni cargos parciales.
- El historial inicial es inmutable; correcciones generan movimiento.

### Traslado y retiro

- Son acciones sobre la ficha de matrícula, no CRUD de historial.
- Validan contexto, vacantes y fecha.
- Actualizan asignación actual y agregan movimiento en una transacción.
- Retiro define efecto sobre asistencia, evaluación y obligaciones antes de confirmarse.
- **[DECISIÓN]** Reglas de reactivación, promoción y egreso.

## 3. Docente, asignación y carga

### Flujo

1. Abrir ficha del docente y año/periodo.
2. Revisar perfil, especialidad y carga actual.
3. Seleccionar aula/curso elegible y vigencia.
4. Revisar horas esperadas, disponibilidad y conflictos.
5. Confirmar asignación o cambio con vigencia.
6. Consultar resultado en horario, carga y portal del docente.

### Reglas

- No sobrescribir la asignación histórica.
- El docente autenticado solo ve sus asignaciones vigentes.
- Tutoría y curso son capacidades diferentes.
- Especialidad puede advertir incompatibilidad; **[DECISIÓN]** si bloquea.
- Cambios posteriores a publicación de horario exigen revisión de conflictos.

## 4. Constructor de horarios

### Flujo

1. Seleccionar año y aula o docente.
2. Abrir versión borrador y mostrar días/bloques válidos por nivel.
3. Seleccionar una celda y elegir asignación elegible.
4. El sistema muestra disponibilidad de docente, aula y grupo antes de aceptar.
5. Editar el conjunto, copiar patrón o duplicar versión cuando sea útil.
6. Revisar resumen de carga, huecos y conflictos.
7. Publicar como una transacción y dejar una única versión vigente por ámbito.
8. Ofrecer vistas por aula, docente y estudiante.

### Reglas

- El grupo/asignación pertenece al aula y año del horario.
- Un docente no se cruza entre aulas.
- Una aula no tiene dos actividades en el mismo bloque.
- Se respetan bloques pedagógicos, recreos y disponibilidad.
- Publicar no reescribe versiones anteriores.
- Cambios posteriores generan nueva versión o ajuste auditado.

## 5. Sesión de clase

### Flujo

1. Desde horario o inicio, abrir la sesión de hoy.
2. Revisar grupo, tema, secuencia y recursos.
3. Acceder a asistencia, material, tarea o evaluación en el mismo contexto.
4. Marcar estado de sesión: programada, en curso, dictada, cancelada según reglas.
5. Cerrar con resumen y pendientes.

### Reglas

- La sesión nace de día + bloque + asignación + fecha.
- Puede haber más de una sesión del mismo grupo en una fecha si son bloques distintos.
- Cancelación no equivale a eliminar.
- La sesión académica y la asistencia comparten identidad de ocurrencia.

## 6. Asistencia

### Flujo

1. Docente selecciona una sesión de su grupo.
2. El sistema precarga estudiantes con matrícula vigente.
3. Acción inicial configurable, por ejemplo todos presentes.
4. Marcar excepciones: ausencia, tardanza o justificación.
5. Revisar resumen y guardar la planilla completa.
6. Cerrar cuando corresponda.
7. Generar alertas según política y mostrar siguiente pendiente.

### Reglas

- El estudiante pertenece al aula/grupo y fecha.
- Se registra estado, hora/minutos si aplica, sustento y actor.
- Justificación tiene flujo y documento opcional; no se escribe como estado libre.
- Cierre bloquea edición; reapertura exige capacidad, motivo y auditoría.
- No se permiten duplicados por estudiante/sesión.
- **[DECISIÓN]** Diferenciar asistencia de puerta y asistencia por curso.

## 7. Evaluación EBR

### Configuración previa autorizada

Curso → competencias → capacidades → desempeños por nivel/grado. La programación vincula periodo, grupo y competencia del mismo curso.

### Flujo de libreta

1. Docente selecciona grupo y periodo.
2. Revisa evidencias/elementos y escala aplicable.
3. Abre planilla con estudiantes precargados.
4. Registra calificaciones por competencia/evidencia según el modelo aprobado.
5. El sistema valida rango/escala y calcula resultados sin fórmulas duplicadas en frontend.
6. Revisa pendientes y advertencias.
7. Guarda borrador o publica.
8. Cierre de periodo bloquea cambios y consolida resultados.

### Reglas

- Estudiante pertenece al grupo.
- Competencia y grupo pertenecen al mismo curso.
- Capacidad, desempeño e instrumento pertenecen a una rama coherente.
- Escala y conclusión descriptiva se configuran por nivel.
- Promedios y ponderaciones son reglas documentadas, no suposiciones.
- Publicación y cierre son estados distintos.
- Cambios posteriores requieren reapertura autorizada y valores anterior/nuevo.
- **[DECISIÓN]** AD/A/B/C, escala numérica, pesos, recuperación y redondeos.

## 8. Tareas y entregas

### Docente

1. Desde grupo/sesión crear tarea.
2. Definir instrucciones, fecha y hora límite, destinatarios y archivos.
3. Vincular evidencia de evaluación si corresponde.
4. Publicar a estudiantes elegibles.
5. Abrir bandeja de entregas, revisar, retroalimentar y calificar/devolver.
6. Cerrar con resumen de pendientes y revisadas.

### Estudiante

1. Abre tarea desde inicio o curso.
2. Consulta instrucciones y estado.
3. Escribe respuesta y carga archivos.
4. Confirma entrega; puede ver comprobante/estado y correcciones permitidas.
5. Recibe retroalimentación y resultado publicado.

### Reglas

- Estudiante y docente se derivan de la identidad, no se envían arbitrariamente.
- Archivos tienen carga/descarga segura, límites y autorización.
- Entrega tardía y reintentos siguen reglas visibles.
- Revisión conserva historial y no altera entregas ajenas.

## 9. Exámenes

Se difiere hasta que grupos, identidad, archivos y evaluación sean estables.

### Alcance posterior

Banco de preguntas, alternativas, configuración, publicación, intentos, respuestas, tiempo, calificación y revisión. Los ajustes manuales son eventos auditados asociados a intento/resultado, no CRUD libre.

## 10. Tesorería

### Generación de obligaciones

1. Configurar conceptos, tarifas por año/grado y cronograma.
2. Al confirmar matrícula o mediante proceso masivo, generar obligaciones elegibles.
3. Revisar duplicados, descuentos y excepciones.
4. Confirmar y publicar estado de cuenta.

### Cobro

1. Buscar estudiante o responsable con consulta auxiliar mínima autorizada.
2. Abrir estado de cuenta y obligaciones pendientes.
3. Seleccionar una o varias obligaciones y distribuir importe.
4. Revisar pagos parciales, saldo, excedente y vuelto según reglas.
5. Registrar medio y operación; validar duplicados.
6. Confirmar en una transacción pago, aplicaciones, saldos, comprobante y detalles.
7. Mostrar comprobante y estado actualizado.

### Reglas

- Pago, obligaciones y matrícula son coherentes con el estudiante.
- No aplicar más que el pago ni que el saldo.
- Importes, descuentos y totales no pueden ser negativos o inconsistentes.
- Correlativo lo asigna el sistema.
- Edición/borrado no es la vía de corrección: anulación, nota o reversa con motivo.
- **[DECISIÓN]** Caja, arqueo, excedentes, becas, descuentos y facturación externa.

## 11. Comunicados y notificaciones

### Comunicado

1. Redactar contenido y adjuntos.
2. Seleccionar audiencia por rol/nivel/grado/aula/grupo/dependientes autorizados.
3. Revisar alcance y programación.
4. Publicar, generar entregas y registrar lecturas.
5. Consultar cobertura sin ver contenido privado fuera del alcance.

### Notificación derivada

Un evento confirmado genera aviso con plantilla, destinatario y preferencias. El autoservicio solo muestra avisos propios. Administración global, si existe, es otra capacidad y minimiza datos.

## 12. Reportes

1. Seleccionar tipo de reporte y contexto.
2. Aplicar filtros compatibles.
3. Revisar definición del indicador y vista previa.
4. Exportar si tiene capacidad.
5. Registrar actor y filtros cuando haya datos personales.

Reportes prioritarios: matrícula, movimientos, asistencia, resultados EBR, carga docente, horarios, deudas, caja y actividad virtual.
