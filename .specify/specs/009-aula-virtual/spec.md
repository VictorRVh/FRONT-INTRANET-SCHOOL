# Aula virtual: especificación

## 1. Alcance, Modelo Mental y Pareto

El aula virtual complementa las clases presenciales con tareas y materiales por curso y sección. Un recurso puede ser general para el grupo o asociarse a una sesión de clase ya planificada. La creación y edición de sesiones pertenece a Planificación; Aula Virtual las consulta para organizar publicaciones. Las reuniones mediante enlace son opcionales y usan el recurso de reunión existente. El docente gestiona solo sus asignaciones; cada estudiante consulta lo publicado para su matrícula. El superadministrador administra las aulas de los cursos activos sin suplantar estudiantes.

## 2. Maquetación Estructural

```text
Docente → navegación global → hover/foco en Aula virtual → menú del curso
                                                       → Tareas | Materiales | Unidades | Reuniones
                                                       → canvas del área activa
Estudiante → navegación global → hover/foco en Aula virtual → menú del curso
                                                          → áreas disponibles → canvas del área activa
```

El menú del curso aparece junto a la opción global Aula virtual al pasar el cursor o enfocar esa opción; no ocupa una columna permanente. En dispositivos táctiles, un control junto a Aula virtual despliega las áreas. Cambiar de área conserva el curso y la sección. Las publicaciones generales del grupo permanecen visibles al consultar una sesión. La proximidad agrupa el curso y su selector de sesión; la región común agrupa cada recurso; la conectividad enlaza tarea, entrega y revisión sin crear otro modelo de sesiones.

## 3. Inventario de Bloques, Jerarquía y Decisiones

- Contexto: curso y sección asignados o matriculados; para el docente, sesión de clase opcional.
- Sesiones: se consultan desde Planificación; Aula Virtual no crea una segunda sesión ni modifica la planificación.
- Tareas: título, instrucciones y fecha de entrega; publicación, entrega y revisión.
- Materiales y sílabos: título, descripción y archivo o enlace.
- Unidades: el docente publica las unidades que los estudiantes pueden consultar.
- Reuniones: título, fecha, hora y enlace externo; no crea reuniones en terceros.
- Navegación contextual: las cuatro áreas aparecen en un menú lateral flotante al pasar el cursor o enfocar Aula virtual; la opción activa identifica el canvas.
- Alcance del recurso: publicación general del grupo o asociada a una sesión del mismo grupo.
- Acción principal: crear o entregar según el contexto. Las acciones destructivas se separan.
- Las entregas posteriores a la fecha se aceptan y se identifican como atrasadas.

## 4. Contrato de Flujo, Estados y Robustez

- **Vacío:** se informa que no existen actividades o asignaciones.
- **Sin sesiones planificadas:** se pueden publicar recursos generales del grupo; no se inventan sesiones.
- **Carga:** se identifica la operación en curso.
- **Entrada/error:** se conservan los datos y se muestran errores de validación y autorización.
- **Incompleto:** tareas pendientes, entregadas y pendientes de revisión se distinguen.
- **Sesión ajena:** el servidor rechaza asociar un recurso a una sesión de otro grupo.
- **Cierre:** se confirma la publicación, entrega o revisión.
- **Deshacer:** el docente puede revertir el último cambio de publicación o visibilidad de una unidad o actividad si el estado remoto sigue siendo el que dejó esa acción. Se limita a cambios de estado; no revierte creación, edición, entrega ni eliminación.

El backend verifica el alcance en cada operación y descarga. Los archivos son privados. Una tarea no modifica automáticamente calificaciones oficiales; las entregas conservan versiones.

## 5. Checklist de Auditoría Teórica

- La navegación separa tareas, materiales y reuniones sin exponer catálogos administrativos.
- La relación recurso-sesión usa `recursos.sesion_clase_id` y `recursos.grupo_id`; no requiere migraciones.
- Cada usuario ve solo sus acciones y contenido autorizado, evitando sobrecarga y exposición ajena.
