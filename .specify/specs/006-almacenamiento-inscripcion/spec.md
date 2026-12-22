# Especificación: Almacenamiento del proceso de inscripción

**Iteración:** 006 · **Fuente de requerimientos:** solicitud del usuario (reorganización del almacenamiento) · **Arquitectura rectora:** `.specify/specs/004-arquitectura-intranet-cramer/EMAE.md`

## 1. Alcance, Modelo Mental y Pareto

El proceso de inscripción existe y funciona hasta la confirmación de secretaría, pero hoy los datos quedan concentrados en la preinscripción. La tarea es **reorganizar el almacenamiento** para que cada dato viva en la tabla que le corresponde según las migraciones existentes, sin crear tablas ni columnas nuevas.

Secuencia de almacenamiento (6 fases, en orden):

```text
1. Usuario del apoderado/representante  →  tabla usuarios (cuenta de acceso)
2. Familiares y apoderados              →  apoderados + vínculo apoderados_estudiante
                                          y su pivote apoderado_estudiante_apoderado
3. Postulación                          →  postulaciones (código de solicitud como
                                          código de admisión, estado, datos académicos)
4. Datos del estudiante                 →  estudiantes (campos exactos del frontend)
5. Pagos                                →  pagos + concepto/obligación/aplicación de
                                          tesorería (voucher, importe, institución)
6. Comprobante                          →  solo al confirmar secretaría; asociado al
                                          pago y al vínculo del apoderado
```

Núcleo: **cada fase escribe en su tabla dentro de una sola transacción**, evitando duplicados, y la fase 6 es el único momento en que nace el comprobante.

## 2. Inventario de Tablas (migraciones y modelos del backend)

Inventario verificado el 21/12/2026 contra la base desplegada `cramerdata` (`SHOW CREATE TABLE`) y los archivos de migración del repositorio.

| Tabla | Campos usados por la confirmación | Relación comprobada |
|---|---|---|
| `usuarios` | `rol_id`, nombres, apellidos, `usuario`, `email`, `password_hash`, `password_cambiada`, `activo`, `primera_vez` | Cuenta por DNI; el usuario se vincula en `apoderados_estudiante.usuario_id`. |
| `apoderados` | `dni`, `nombres`, `parentesco`, `telefono`, `email`, `es_responsable_pago` | Identidad de cada familiar; `dni` único nullable. |
| `apoderados_estudiante` | `estudiante_id`, `usuario_id`, `parentesco`, `vive_con_estudiante`, `es_contacto_principal`, `autorizado_recojo` | Vínculo estudiante↔cuenta; `estudiante_id` es único. **No tiene `apoderado_id`**: el apoderado se asocia por el pivote `apoderado_estudiante_apoderado` (`apoderado_id` + `apoderados_estudiante_id`). |
| `preinscripciones` | `codigo_solicitud`, datos del formulario, `numero_voucher`, `monto_pago`, `estado` | Conserva el payload público y es el registro bloqueado (`lockForUpdate`) durante la confirmación. `codigo_solicitud` es único. |
| `postulaciones` | `preinscripcion_id`, `apoderado_estudiante_id`, `estudiante_id`, `codigo_admision`, `estado`, `fecha_postulacion` y los campos académicos de la solicitud | `codigo_admision` único (= `codigo_solicitud`, clave de idempotencia). FKs al estudiante y al vínculo son nullable para crearla antes que ellos. **No tiene `apoderado_id`**. |
| `estudiantes` | `codigo_estudiante`, `dni`, `nombres`, `apellidos`, `fecha_nacimiento`, `sexo`, `direccion`, `estado` | DNI único nullable. No se agregan columnas; el resto del formulario permanece en preinscripción. |
| `datos_institucion` | `id`, `activo` | Institución vigente asociada al pago. |
| `pagos` | `estudiante_id`, `institucion_id`, `codigo_pago`, `fecha_pago`, `monto_total`, `medio_pago`, `numero_operacion`, `estado`, `observacion` | FKs a estudiante e institución. **No existe `postulacion_id` ni `apoderado_id`**: la solicitud se identifica con `observacion = Inscripción <codigo_solicitud>`. |
| `conceptos_pago`, `obligaciones_pago`, `aplicaciones_pago` | concepto "Inscripción", obligación `pagado` y aplicación al pago | El pago se aplica al concepto de inscripción del estudiante en el año lectivo de la solicitud. |
| `comprobantes_pago` | `pago_id`, `apoderado_estudiante_id`, tipo, serie, correlativo, fecha, importes, estado | FK a pago y al **vínculo** del apoderado; uno por pago. **No existe `cliente_id` ni la tabla `clientes`** en el entorno objetivo. |
| `detalles_comprobante` | `comprobante_id`, `aplicacion_pago_id`, `descripcion`, cantidad e importes | Detalle generado por `PagoService`. |

> **Discrepancia resuelta:** un resumen heredado documentaba una consulta previa en la que `comprobantes_pago` apuntaba a `cliente_id → clientes` (espejo del apoderado). La verificación directa de `cramerdata` mostró el esquema real con `apoderado_estudiante_id → apoderados_estudiante` y **sin** tabla `clientes`; el código y las migraciones del repositorio fueron alineados a ese esquema. No se crean tablas ni columnas nuevas en esta iteración.

## 3. Contrato de Flujo y Estados

- **Orden obligatorio:** usuario → familiares/vínculo → postulación → estudiante → pago → comprobante. Cada fase depende de la anterior (FK sobre IDs ya persistidos); el estudiante se asegura antes de crear el vínculo porque su FK es obligatoria.
- **Transacción:** la confirmación completa corre en una sola `DB::transaction` con `lockForUpdate` sobre la preinscripción; ante cualquier error se revierte todo y se responde con el envelope `{ success:false, message, errors? }` correspondiente.
- **Idempotencia / sin duplicados:** reintentos no crean usuario, estudiante, apoderado, postulación, pago ni comprobante adicionales. Búsqueda previa por DNI (estudiante y apoderado), por cuenta vinculada, por `codigo_admision = codigo_solicitud`, por la marca de observación del pago y por `pago_id` en el comprobante.
- **Vinculación:** el pago referencia estudiante e institución (y a la solicitud por la marca de observación); el comprobante referencia el pago y el vínculo del apoderado responsable, y se registra **solo** en la confirmación de secretaría.
- **Confirmación de secretaría:** valida información requerida y monto > 0 → genera la cuenta/familiares/postulación/estudiante/pago → emite el comprobante → marca la preinscripción `aprobado` con voucher e importe. Mantiene el flujo actual del FUM (Aceptar = `update` + `generar-cuenta`; Rechazar = `update` con `estado:'rechazado'`).
- **Compatibilidad:** los endpoints y contratos usados por el frontend (`/preinscripcion/store|update|view|list|generar-cuenta`) se conservan; los cambios son internos al almacenamiento.

## 4. Límites (fuera de alcance)

- No se crean tablas ni columnas nuevas sin necesidad.
- No se altera el formulario público de 5 pasos ni su payload.
- No se modifica el PDF de consentimiento (texto legal: requiere al abogado).
- No se toca backend fuera de los archivos aprobados para esta tarea (migraciones, modelos, controladores/servicios del proceso de inscripción).

## 5. Checklist de Auditoría

- [x] Cada dato del frontend tiene tabla destino única y verificada contra la migración correspondiente (inventario de la sección 2 contrastado con `SHOW CREATE TABLE`).
- [x] El usuario del apoderado se crea una sola vez y se reutiliza en el reintento HTTP.
- [x] El estudiante queda vinculado a su postulación y a sus familiares por la tabla intermedia, con apoderado principal identificado (`es_contacto_principal`).
- [x] El pago referencia estudiante e institución, y a la solicitud por su marca de observación.
- [x] El comprobante solo nace tras la confirmación de secretaría, asociado al pago y al vínculo del apoderado.
- [x] Todo el alta usa `DB::transaction`; fallo inducido en emisión verificó rollback.
- [x] Reintentos y dobles envíos no duplican registros (segunda llamada idéntica sin variar conteos).
- [x] El flujo actual de confirmación de secretaría sigue funcionando igual (prueba HTTP completa).
- [x] Verificación final: `npx tsc -b`, `npm run lint`, `npm run build` y pruebas HTTP contra la API.
