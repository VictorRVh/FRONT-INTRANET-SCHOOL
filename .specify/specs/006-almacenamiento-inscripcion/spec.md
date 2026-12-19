# EspecificaciÃ³n: Almacenamiento del proceso de inscripciÃ³n

**IteraciÃ³n:** 006 Â· **Fuente de requerimientos:** solicitud del usuario (reorganizaciÃ³n del almacenamiento) Â· **Arquitectura rectora:** `.specify/specs/004-arquitectura-intranet-cramer/EMAE.md`

## 1. Alcance, Modelo Mental y Pareto

El proceso de inscripciÃ³n existe y funciona hasta la confirmaciÃ³n de secretarÃ­a, pero hoy los datos quedan concentrados en la preinscripciÃ³n. La tarea es **reorganizar el almacenamiento** para que cada dato viva en la tabla que le corresponde segÃºn las migraciones existentes, sin crear tablas ni columnas nuevas.

Secuencia de almacenamiento (6 fases, en orden):

```text
1. Usuario del apoderado/representante  â†’  tabla de usuarios (cuenta de acceso)
2. Familiares y apoderados              â†’  persona + tabla intermedia estudianteâ†”apoderado
3. PostulaciÃ³n                          â†’  registro de preinscripciÃ³n (instituciÃ³n, aÃ±o lectivo,
                                          nivel, grado, secciÃ³n, tipo de ingreso, fecha, estado)
4. Datos del estudiante                 â†’  tabla de estudiantes (campos exactos del frontend)
5. Pagos                                â†’  mÃ³dulo de tesorerÃ­a (concepto, importe, estudiante,
                                          apoderado, postulaciÃ³n, fecha, medio, estado)
6. Comprobante                          â†’  solo al confirmar secretarÃ­a; asociado a pago,
                                          estudiante, apoderado e instituciÃ³n
```

NÃºcleo: **cada fase escribe en su tabla dentro de una sola transacciÃ³n**, evitando duplicados, y la fase 6 es el Ãºnico momento en que nace el comprobante.

## 2. Inventario de Tablas (migraciones y modelos del backend)

| Tabla | Campos usados por la confirmación | Relación comprobada |
|---|---|---|
| `usuarios` | `rol_id`, nombres, apellidos, `usuario`, `email`, `password_hash`, `password_cambiada`, `activo`, `primera_vez` | Cuenta por DNI; el usuario se vincula en `apoderados_estudiante.usuario_id`. |
| `apoderados` | `dni`, `parentesco`, `es_responsable_pago` | Identidad del representante; DNI único nullable. |
| `apoderados_estudiante` | `apoderado_id`, `estudiante_id`, `usuario_id`, parentesco y banderas de vínculo | Tabla puente; ambas FKs son NOT NULL y el par apoderado/estudiante es único. |
| `preinscripciones` | `codigo_solicitud`, `codigo_admision` se deriva, datos del formulario, `numero_voucher`, `monto_pago`, `estado` | Conserva el payload público y es el registro bloqueado durante la confirmación. `codigo_solicitud` es único. |
| `postulaciones` | `apoderado_id`, `apoderado_estudiante_id`, `estudiante_id`, `codigo_admision`, `estado`, `fecha_postulacion` | `codigo_admision` único; FKs al estudiante y vínculo nullable para permitir crearla antes de ellos. |
| `estudiantes` | `dni`, `nombres`, `apellidos`, `fecha_nacimiento`, `sexo`, `direccion`, `estado` | DNI único nullable. No se agregan columnas; el resto del formulario permanece en preinscripción. |
| `datos_institucion` | `id`, `activo` | Institución vigente asociada al pago. |
| `pagos` | `estudiante_id`, `institucion_id`, `codigo_pago`, `fecha_pago`, `monto_total`, `medio_pago`, `numero_operacion`, `estado`, `observacion` | No existe `postulacion_id` ni `apoderado_id`. La postulación se identifica con `observacion = Inscripción <codigo_solicitud>`. |
| `clientes` | `id`, documento, nombre/razón social, dirección | Espejo 1:1 de apoderado con la misma PK; el servicio de pagos lo crea al emitir. |
| `comprobantes_pago` | `pago_id`, `cliente_id`, tipo, serie, correlativo, fecha, importes y estado | FK a pago y cliente; cliente representa al apoderado responsable. |
| `detalles_comprobante` | `comprobante_id`, `aplicacion_pago_id`, descripción, cantidad e importes | Detalle generado por `PagoService`. |

El inventario procede de las migraciones/modelos actuales. El resumen heredado documenta una consulta previa a la BD desplegada (incluido `cliente_id`); antes de ejecutar migraciones o pruebas destructivas se debe volver a comprobar el entorno objetivo. No se crean tablas ni columnas nuevas en esta iteración.
## 3. Contrato de Flujo y Estados

- **Orden obligatorio:** usuario â†’ familiares â†’ postulaciÃ³n â†’ estudiante â†’ pago. Cada fase depende de la anterior (FK sobre IDs ya persistidos).
- **TransacciÃ³n:** cada fase (y la confirmaciÃ³n completa) se ejecuta en `DB::transaction`; ante cualquier error se revierte todo y se responde con el envelope `{ success:false, message, errors? }` correspondiente.
- **Idempotencia / sin duplicados:** reintentos no crean usuario, estudiante, apoderado, postulaciÃ³n ni pago adicionales. BÃºsqueda previa por DNI (estudiante y apoderado) y por usuario existente antes de crear.
- **VinculaciÃ³n:** el pago referencia estudiante, apoderado responsable y postulaciÃ³n; el comprobante referencia el pago y se registra **solo** en la confirmaciÃ³n de secretarÃ­a.
- **ConfirmaciÃ³n de secretarÃ­a:** valida que la informaciÃ³n requerida estÃ© completa y el pago verificado â†’ genera comprobante â†’ registra comprobante â†’ actualiza estados de la postulaciÃ³n y del pago. Mantiene el flujo actual de confirmaciÃ³n (no se rompe el FUM existente).
- **Compatibilidad:** los endpoints y contratos hoy usados por el frontend (`/preinscripcion/store|update|view|list|generar-cuenta`) se conservan; los cambios son internos al almacenamiento.

## 4. LÃ­mites (fuera de alcance)

- No se crean tablas ni columnas nuevas sin necesidad.
- No se altera el formulario pÃºblico de 5 pasos ni su payload.
- No se modifica el PDF de consentimiento (texto legal: requiere al abogado).
- No se toca backend fuera de los archivos aprobados para esta tarea (migraciones, modelos, controladores/servicios del proceso de inscripciÃ³n).

## 5. Checklist de AuditorÃ­a

- [ ] Cada dato del frontend tiene tabla destino Ãºnica y verificada contra la migraciÃ³n correspondiente.
- [x] El usuario del apoderado se crea una sola vez y se reutiliza en el reintento HTTP.
- [ ] El estudiante queda vinculado a su postulaciÃ³n y a sus familiares por la tabla intermedia, con apoderado principal identificado.
- [ ] El pago referencia estudiante, apoderado, postulaciÃ³n e instituciÃ³n.
- [ ] El comprobante solo nace tras la confirmaciÃ³n de secretarÃ­a, asociado correctamente.
- [x] Todo el alta usa `DB::transaction`; fallo inducido en emisión verificó rollback.
- [ ] Reintentos y dobles envÃ­os no duplican registros.
- [ ] El flujo actual de confirmaciÃ³n de secretarÃ­a sigue funcionando igual.
- [ ] VerificaciÃ³n final: `npx tsc -b`, `npm run lint`, `npm run build` y pruebas HTTP contra la API.
