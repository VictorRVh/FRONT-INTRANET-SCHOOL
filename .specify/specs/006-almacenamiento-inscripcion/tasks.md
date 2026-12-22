# Tasks: almacenamiento del proceso de inscripción

## Inventario y contrato

- [x] Revisar migraciones y modelos existentes en el backend.
- [x] Documentar las relaciones reales y los campos disponibles en `spec.md` y `plan.md`.
- [x] Registrar límites de esquema: pago sin FK a postulación; comprobante por `apoderado_estudiante_id` (no existe `clientes`/`cliente_id` en el entorno).

## Backend

- [x] Hacer atómica la confirmación con bloqueo de la preinscripción.
- [x] Reutilizar o crear la cuenta y el apoderado sin duplicar por DNI.
- [x] Reutilizar o crear la postulación por `codigo_solicitud`.
- [x] Reutilizar o crear estudiante y vínculo usando sus columnas existentes.
- [x] Registrar pago de inscripción con marca idempotente y sin emitir aún comprobante.
- [x] Emitir comprobante desde `PagoService` durante la confirmación.
- [x] Validar monto mayor que cero y traducir errores del registro de pagos a 422.

## Frontend

- [x] Rechazar monto vacío, no numérico o menor que 1 en la confirmación FUM.
- [x] Aceptar `postulacion`, `pago` y `comprobante` como datos opacos del resultado.
- [x] Mostrar confirmación de emisión cuando el backend devuelve comprobante.

## Verificación

- [x] Ejecutar `php -l` en los cuatro archivos backend modificados.
- [x] Ejecutar `npx tsc -b`, `npm run lint` y `npm run build` en el frontend.
- [x] Confirmar el entorno local `cramerdata` y aplicar la migración pendiente `2026_12_16_032922_create_apoderado_estudiante_apoderado_table`.
- [x] Probar por HTTP registro, actualización FUM, rechazo de monto cero (422), rollback tras fallo de emisión, confirmación y reintento; verificar una fila por entidad y limpiar los datos sintéticos.
- [x] Revisar el contrato de respuesta; las entidades adicionales se tipan opacas hasta que el front necesite sus campos.
- [x] Prueba end-to-end 21/12/2026: `store` → `generar-cuenta` con las 6 fases; segunda llamada idéntica sin duplicar (conteos idénticos); datos sintéticos limpiados y BD restaurada al snapshot inicial.
