# Plan: Preinscripción y Formulario Único de Matrícula

**Spec:** [spec.md](./spec.md)

## Resumen

Completar el acceso desde la bandeja al FUM, reutilizando los pasos públicos y el contrato existente de preinscripción. Retirar el flujo `/preinscripcion-mia` sin endpoints verificados.

## Contexto técnico

- React 19, TypeScript, Tailwind CSS v4, React Router y TanStack Query.
- El formulario, los pasos, tipos, validación y `buildPayload` existentes viven en `src/features/preinscripcion-publica`.
- El cliente compartido expone `viewOne` y `updateOne`; la API pública expone verificación DNI, consulta del representante y registro.
- `POST /preinscripcion/generar-cuenta` y `CredencialesModal` ya existen.
- Las llamadas backend usan POST y Bearer mediante el cliente común, salvo las rutas públicas.

## Diseño de implementación

1. Crear el mapeo de registro a formulario sin duplicar lógica de normalización y definir el cálculo del primer paso pendiente.
2. Implementar el FUM en `src/features/preinscripcion` con el modo nuevo de cuatro pasos y edición de seis pasos.
3. En edición, cargar con `viewOne`, guardar con `updateOne`, pedir la cuenta con el endpoint ya existente y mostrar el modal de credenciales. Consultar el DNI del representante con la función ya compartida.
4. Usar el estado `rechazado` en `updateOne` tras confirmación. No crear endpoint ni campo nuevos.
5. Añadir el caso de ruta FUM en `MenuRoute` bajo el permiso de preinscripción.
6. Retirar página y navegación de `/preinscripcion-mia`; conservar `CredencialesModal` y trasladar el tipo de respuesta de generación de cuenta a un módulo que no se elimine.
7. Actualizar tareas y ejecutar typecheck, lint y build.

## Riesgos y límites

- Los datos de edición dependen de la respuesta real de `viewOne`; el mapeo debe usar solo los campos del formulario y del contrato ya inspeccionado.
- El backend ahora almacena y expone paterno y materno para estudiante y representante. Mantiene `apellidos` y `rep_apellidos` unidos para compatibilidad; las columnas nuevas quedan vacías en filas antiguas para evitar inferencias que puedan cambiar el nombre.
- La generación de cuenta debe recibir voucher y monto tras guardar la solicitud.
- No se modifica backend ni se crean commits.
