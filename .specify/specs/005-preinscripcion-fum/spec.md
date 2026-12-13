# Especificación: Preinscripción y Formulario Único de Matrícula

## 1. Alcance, Modelo Mental y Pareto

La familia registra una solicitud pública en cuatro pasos. Secretaría localiza esa solicitud en la bandeja y completa sus datos de representante, servicio, información académica y voucher para aceptarla o rechazarla. El modelo coincide con el trabajo real: recibir una solicitud y completar su matrícula desde el mismo expediente.

El núcleo es encontrar una solicitud y completar los campos faltantes. La consulta de DNI, edición, pago y decisión se revelan en los pasos correspondientes. La página `/preinscripcion-mia` queda fuera del flujo porque sus endpoints no existen.

## 2. Maquetación Estructural (Diagrama en bloques ASCII)

```text
BANDEJA DE PREINSCRIPCIONES
├── Búsqueda por DNI o código
├── Solicitudes y estado
└── Acción: abrir FUM

FUM NUEVO
├── Identificación y verificación del estudiante
├── Domicilio
├── Familiar y contactos
├── Revisión
└── Enviar → confirmación y retorno a la bandeja

FUM DE SOLICITUD EXISTENTE
├── Estudiante
├── Domicilio
├── Familiar
├── Representante legal
├── Servicio y académico
└── Voucher y decisión
    ├── Aceptar → guardar, generar cuenta y mostrar credenciales
    └── Rechazar → confirmar y guardar estado rechazado
```

Proximidad agrupa los datos por sección; región común separa bandeja y formulario; similitud conserva los pasos compartidos con el formulario público; conectividad uniforme muestra el orden secuencial; Prägnanz mantiene una sola tarea principal por estado; chunking limita cada paso a una sección funcional.

## 3. Inventario de Bloques, Jerarquía y Decisiones

- La bandeja reúne búsqueda, resultados y acceso al FUM; cada fila abre la solicitud existente.
- El FUM nuevo reutiliza los cuatro pasos públicos y registra por el endpoint público existente; al terminar vuelve a la bandeja.
- El FUM existente comienza en el primer paso incompleto y presenta seis pasos: estudiante, domicilio, familiar, representante, servicio y académico, voucher y aceptación.
- Aceptar guarda los datos mediante la actualización existente y solicita la generación de cuenta con el endpoint disponible. Las credenciales se muestran en el componente reutilizable existente.
- Rechazar es una acción separada y requiere confirmación antes de actualizar el estado.
- Se retira la navegación y página `/preinscripcion-mia`, cuyos endpoints no existen.
- Las opciones destructivas o definitivas se aíslan de la navegación ordinaria. No se agregan campos, rutas ni estados de negocio fuera del contrato registrado.

## 4. Contrato de Flujo, Estados y Robustez

- **Estado Vacío / Primer Uso:** la bandeja permite buscar o iniciar el FUM nuevo; cada paso identifica la tarea y conserva el contexto del expediente.
- **Estado de Carga / Transición:** buscar DNI, cargar una solicitud, guardar, aceptar y rechazar comunican actividad y bloquean envíos duplicados.
- **Estado de Entrada / Error:** los errores de validación se asocian a campos y pasos; los errores de API conservan los datos ingresados y permiten corregir o reintentar.
- **Estado Incompleto / En Progreso:** el indicador muestra el avance; la edición abre el primer paso incompleto y permite regresar a pasos anteriores.
- **Estado Final / Cierre:** el envío nuevo confirma el código y vuelve a la bandeja; la aceptación muestra las credenciales devueltas; el rechazo confirma el cambio de estado.

## 5. Checklist de Auditoría Teórica

- La familia y secretaría ven solo los datos y acciones necesarios para su siguiente tarea.
- La secuencia agrupa campos por significado, reduce decisiones simultáneas y evita volver a capturar datos del estudiante.
- La bandeja conserva una búsqueda por DNI o código y un acceso directo por solicitud.
- Carga, validación, incompleto, éxito, rechazo y falta de permiso tienen una salida comprensible.
