# Aula virtual: especificación

## 1. Alcance, Modelo Mental y Pareto

El aula virtual complementa las clases presenciales con tareas y materiales por curso y sección. Las reuniones mediante enlace son opcionales. El docente gestiona solo sus asignaciones; cada estudiante consulta lo publicado para su matrícula. El superadministrador administra las aulas de los cursos activos sin suplantar estudiantes.

## 2. Maquetación Estructural

```text
Docente → Aula virtual → curso y sección → Tareas | Materiales | Unidades | Reuniones
                                      → entregas y retroalimentación
Estudiante → Aula virtual → Tareas | Materiales | Unidades | Reuniones
                          → entrega de texto o archivos
```

La proximidad agrupa controles del mismo curso; la región común agrupa cada actividad; la similitud conserva el mismo orden de datos; la conectividad enlaza tarea, entrega y revisión; la estructura es regular y divide los contenidos en grupos pequeños.

## 3. Inventario de Bloques, Jerarquía y Decisiones

- Contexto: curso y sección asignados o matriculados.
- Tareas: título, instrucciones y fecha de entrega; publicación, entrega y revisión.
- Materiales y sílabos: título, descripción y archivo o enlace.
- Unidades: el docente publica las unidades que los estudiantes pueden consultar.
- Reuniones: título, fecha, hora y enlace externo; no crea reuniones en terceros.
- Acción principal: crear o entregar según el contexto. Las acciones destructivas se separan.
- Las entregas posteriores a la fecha se aceptan y se identifican como atrasadas.

## 4. Contrato de Flujo, Estados y Robustez

- **Vacío:** se informa que no existen actividades o asignaciones.
- **Carga:** se identifica la operación en curso.
- **Entrada/error:** se conservan los datos y se muestran errores de validación y autorización.
- **Incompleto:** tareas pendientes, entregadas y pendientes de revisión se distinguen.
- **Cierre:** se confirma la publicación, entrega o revisión.

El backend verifica el alcance en cada operación y descarga. Los archivos son privados. Una tarea no modifica automáticamente calificaciones oficiales; las entregas conservan versiones.

## 5. Checklist de Auditoría Teórica

- La navegación separa tareas, materiales y reuniones sin exponer catálogos administrativos.
- Cada usuario ve solo sus acciones y contenido autorizado, evitando sobrecarga y exposición ajena.
