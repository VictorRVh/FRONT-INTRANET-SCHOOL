# Plan: aula virtual

1. Reutilizar grupos, matrículas, sesiones de clase, recursos, tareas, reuniones y entregas existentes; no añadir migraciones.
2. Consultar las sesiones por el endpoint docente existente y permitir asociar un recurso a una sesión del mismo grupo o mantenerlo general.
3. Validar en backend el alcance de grupo y sesión al crear o editar; exponer el contexto de sesión en las publicaciones.
4. Integrar el selector de sesión en Aula Virtual sin duplicar la creación de sesiones de Planificación; el estudiante conserva su consulta por grupo matriculado.
5. Probar aislamiento, asociación entre grupo/sesión, ciclo de tarea, entregas/versiones, archivos y reuniones.
6. Ofrecer deshacer para el último cambio de publicación/visibilidad, verificando el estado remoto antes de restaurar el estado anterior; no crear historial general ni macros.
7. Mostrar Tareas, Materiales, Unidades y Reuniones en un menú flotante junto a Aula virtual al pasar el cursor o enfocarlo; en táctil, usar un control de expansión y conservar curso y sección al cambiar de área.

Las cuentas estudiantiles no vinculadas necesitan vinculación individual antes de acceder; no se crean asociaciones automáticas.

Referencias: [PerúEduca](https://www.perueduca.pe/), [entregas en Google Classroom](https://support.google.com/edu/classroom/answer/6020285?hl=es), EMAE §10.3.
