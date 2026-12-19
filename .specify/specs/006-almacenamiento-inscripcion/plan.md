# Plan: almacenamiento del proceso de inscripción

## Alcance

Completar la confirmación existente de secretaría en `PreinscripcionService::generarCuenta`, manteniendo los endpoints y el payload vigentes. Todos los registros creados por la confirmación quedan dentro de una sola transacción. El flujo reutiliza tablas y columnas existentes.

## Decisiones verificadas

- `preinscripciones.codigo_solicitud` es único y sirve como clave de idempotencia para la postulación (`codigo_admision`).
- `postulaciones.estudiante_id` y `apoderado_estudiante_id` son nullable para permitir crear la postulación antes del estudiante y su vínculo.
- `apoderados_estudiante.apoderado_id` y `estudiante_id` son obligatorios; por eso el vínculo se crea después de estudiante.
- `pagos` no tiene `postulacion_id` ni `apoderado_id`. Se asociará a la solicitud mediante `observacion = Inscripción <codigo_solicitud>`, y directamente al estudiante e institución por sus FKs.
- `comprobantes_pago` usa `pago_id` y `cliente_id`; `clientes.id` es espejo 1:1 de `apoderados.id`. `PagoService::generarComprobante` resuelve ese espejo y el correlativo.
- El comprobante no se crea con `PagoService::create`, porque ese método lo emite inmediatamente. El pago de inscripción se crea directamente dentro de la transacción y luego se invoca `generarComprobante` solo en la confirmación.
- La tabla de estudiantes solo admite los campos presentes en su migración. Los demás datos del formulario se conservan en la preinscripción; no se crean campos nuevos.
- El formulario público guarda contactos de emergencia en el JSON existente. Sin DNI ni campos relacionales verificados para esos contactos, no se convierten en cuentas o apoderados.

## Secuencia

1. Bloquear la preinscripción con `lockForUpdate` y validar monto, representante, código e institución.
2. Buscar o crear usuario del apoderado por DNI; reutilizar la cuenta ya vinculada si existe.
3. Buscar o crear apoderado.
4. Buscar o crear postulación por `codigo_solicitud`; asignar `admitido`, `fecha_solicitud` y `apoderado_id`.
5. Buscar o crear estudiante por DNI con columnas existentes.
6. Buscar o crear el vínculo apoderado-estudiante y completar las FKs de postulación.
7. Buscar o crear pago por la marca de observación; registrar voucher, importe, estado e institución.
8. Emitir el comprobante de forma idempotente por medio de `PagoService`.
9. Marcar la preinscripción como `aprobado` y devolver cuenta, postulación, pago y comprobante.

## Riesgos y límites

La asociación entre pago y postulación queda como marca textual porque el esquema no tiene FK para esa relación. La información de contactos de emergencia no se normaliza a familiares por falta de identificador y contrato. La confirmación de BD en producción debe verificarse antes de ejecutar migraciones.
