# 06 — Modelo de datos, invariantes y decisiones

> Este documento no ordena migraciones. Define lo que debe especificarse y validarse antes de cambiar el esquema.

## 1. Identidad y perfiles

### Reglas

- Una cuenta puede vincularse a perfiles mediante relaciones únicas y verificadas.
- Crear una cuenta funcional sin perfil requerido deja el acceso incompleto, nunca un acceso global.
- Datos personales compartidos tienen una fuente canónica y un proceso de sincronización/migración.
- **[DECISIÓN]** Persona docente + apoderado: roles múltiples con unión controlada o rol activo seleccionable. No mezclar ambos modelos.
- Los cambios de rol, perfil y vínculo quedan auditados y respetan nivel de privilegio.

### Vínculo familiar requerido

Entidad conceptual `estudiante_apoderado` con:

- Estudiante y apoderado.
- Parentesco controlado.
- Titular/responsable principal si aplica.
- Contacto de emergencia y autorizaciones.
- Vigencia y estado.
- Permisos de consulta académica/financiera cuando se necesiten diferenciar.

Unicidad por vínculo y reglas para evitar duplicados. El pago no crea por sí mismo una relación familiar.

## 2. Estructura académica

- Nivel → grado → sección/aula mantiene coherencia.
- Bloques horarios pertenecen a nivel/jornada mediante relación, no texto.
- Años y periodos validan fechas contenidas y traslapes.
- Aulas tienen capacidad/vacantes si se controla matrícula.
- Cursos y competencias se configuran por nivel/grado según currículo aprobado.
- Catálogos tienen estado y reglas de desactivación; no se borran si tienen historial.

## 3. Matrícula y movimientos

### Invariantes propuestos

1. Una matrícula anual activa por estudiante y año.
2. Aula pertenece al nivel/grado/sección elegido.
3. Vacantes se validan al confirmar, con bloqueo/transacción para evitar carrera.
4. Una matrícula tiene asignación actual y movimientos históricos.
5. Traslado valida destino y actualiza asignación + movimiento en la misma transacción.
6. Retiro/egreso define efectos en asistencia, evaluación y obligaciones.
7. Reintentos no duplican matrícula, movimiento ni obligaciones.
8. Historial es append-only.

### **[DECISIÓN]**

- Migrar de matrícula por periodo a matrícula anual.
- Reglas de promoción, repitencia, reingreso, traslado externo y egreso.
- Documentos obligatorios por nivel y tratamiento de expediente incompleto.

## 4. Asignaciones docentes y grupos

- Toda asignación tiene año y vigencia; opcionalmente periodo.
- Un grupo histórico no cambia de docente sobrescribiendo el registro.
- Aula + curso + año/vigencia evita duplicados incompatibles.
- Carga esperada y carga asignada se calculan por horas/bloques.
- Tutoría se representa aparte.
- Cambios de docente después de horario publicado revalidan conflictos y futuras sesiones.

## 5. Horarios

- Versiones: borrador, publicada, reemplazada/archivada.
- Una versión vigente por año/aula según el ámbito aprobado.
- Celda referencia asignación coherente con aula/año.
- No cruces de docente, aula o grupo en día/bloque.
- Validar disponibilidad y tipos de bloque.
- Publicación es transaccional y conserva versiones.
- Reportes de carga se derivan de la versión publicada.

## 6. Sesiones y asistencia

### Sesión

- Identidad: asignación/horario + fecha + bloque.
- Permite varias sesiones del mismo curso en un día si son bloques distintos.
- Estados controlados: programada, en curso, dictada, cancelada según necesidad.
- Recursos y asistencia referencian la misma ocurrencia.

### Asistencia

- Presente, ausente, tardanza y justificada como estados controlados.
- Hora/minutos, sustento, documento, actor y fecha de registro cuando aplican.
- Estudiante matriculado y vigente en el contexto.
- Planilla única por sesión/estudiante.
- Borrador/cerrada/reabierta; correcciones auditadas.
- No usar `activo` como presencia.

## 7. Evaluación EBR

### Coherencia curricular

- Competencia pertenece al curso del grupo.
- Programación combina periodo + grupo + competencia compatible.
- Capacidad y desempeño pertenecen a la competencia correcta.
- Instrumento y evidencia pertenecen a la misma programación.
- Estudiante calificado pertenece al grupo y tiene matrícula válida.

### Resultados

- Escala por nivel: niveles de logro y equivalencias documentadas.
- Nota máxima, mínimo, pesos y redondeos explícitos.
- Agregación por evidencia, competencia, curso y periodo con una sola implementación de dominio.
- Borrador/publicado/cerrado; portales solo ven publicado.
- Reapertura con motivo y cambios anterior/nuevo.
- Libreta y consolidado se generan desde datos cerrados/publicados según regla.

### **[DECISIÓN]**

- AD/A/B/C y equivalencias numéricas por primaria/secundaria.
- Evaluación por competencia frente a evidencia y fórmula de agregación.
- Recuperación, subsanación, promedio final y conclusión descriptiva.

## 8. Aula virtual y archivos

- Recursos pertenecen a sesión/grupo y tienen audiencia.
- Tarea tiene destinatarios, fecha/hora límite, estado y reglas de entrega.
- Entrega única por tarea/estudiante/intento según regla, con texto, estado y versiones.
- Revisión incluye retroalimentación, calificación opcional y devolución.
- Archivos se almacenan de forma privada y se autorizan al descargar.
- Ajustes de examen son eventos inmutables vinculados a intento/resultado.

## 9. Tesorería

### Obligaciones

- Concepto, tarifa, año/grado y cronograma controlan generación.
- Evitar duplicados por matrícula/concepto/periodo.
- Saldo y estado derivados de obligación, aplicaciones vigentes y ajustes.
- Descuentos/becas/exoneraciones requieren regla, actor y aprobación cuando aplique.

### Cobro transaccional

1. Validar estudiante y obligaciones.
2. Validar moneda, importes, saldos y duplicidad de operación.
3. Registrar pago y aplicaciones.
4. Recalcular saldos y estados.
5. Generar comprobante/detalle y correlativo con bloqueo.
6. Confirmar todo o revertir todo.

### Invariantes

- Suma de aplicaciones vigentes ≤ pago disponible.
- Aplicación por obligación ≤ saldo.
- Pago y obligación corresponden al mismo titular según regla.
- Total del comprobante coincide con su operación y detalles.
- Sin importes negativos ni descuentos mayores al importe.
- Un comprobante por pago si esa es la regla aprobada.
- Anulación/reversa conserva la operación original y el motivo.

## 10. Comunicación

- Comunicado con autor, audiencia, contenido, adjuntos, estado, programación y expiración.
- Entrega por destinatario y confirmación de lectura.
- Notificación propia separada de administración global.
- Eventos reales generan plantillas y entregas idempotentes.
- Reintentos y fallos de canal no alteran la operación escolar que originó el aviso.

## 11. Auditoría y eliminación

- Soft delete no equivale a desactivar ni a cascada lógica.
- Años, aulas, grupos y personas con historial se desactivan bajo reglas.
- Historial, pagos, comprobantes, notas publicadas y asistencia cerrada no usan delete genérico.
- Revisar unicidad con soft-deleted y exists que aceptan registros eliminados.
- Operaciones sensibles guardan motivo, actor, fecha y diferencia de valores.

## 12. Datos de prueba mínimos

Un entorno repetible debe incluir:

- Dos años y periodos con calendario.
- Primaria y secundaria, grados, secciones y aulas.
- Cursos, competencias y bloques por nivel.
- Dos docentes con grupos distintos y un caso de cruce.
- Estudiantes matriculados, uno con traslado y uno retirado.
- Apoderados con uno y varios dependientes, más un apoderado sin vínculo.
- Horarios publicados y sesiones en distintos estados.
- Asistencia con tardanza/falta/justificación.
- Evaluaciones borrador/publicadas/cerradas.
- Tareas con entregas y archivos.
- Tarifas, obligaciones, pagos parciales y comprobantes.
- Usuarios con privilegios distintos para probar escalada.

## 13. Migración y compatibilidad

Toda migración de este modelo requiere:

- Inventario de datos actuales y calidad.
- Mapa origen → destino y tratamiento de duplicados.
- Respaldo y reversa.
- Validaciones posteriores de conteos y relaciones.
- Estrategia para contratos existentes durante transición.
- Datos históricos preservados; no reset como solución.
