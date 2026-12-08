# 05 — UX profesional y selección de controles

> Documento estructural. No prescribe colores, medidas ni estilos visuales.

## 1. Matriz obligatoria de controles

| Tipo de dato o decisión | Control correcto | Práctica prohibida |
|---|---|---|
| Sí/no independiente | Checkbox con etiqueta explícita | Pedir `1/0`, `sí/no` o `true/false` como texto |
| Activar una preferencia de efecto inmediato | Control de activación solo si el efecto es claro y reversible | Usarlo para confirmar operaciones irreversibles |
| Una opción entre 2–5 visibles | Grupo de radios | Select innecesario o texto libre |
| Varias opciones entre pocas | Grupo de checkboxes | Campo de texto separado por comas |
| Una opción entre muchas | Combobox/select con búsqueda | Select plano de 100+ opciones |
| Varias entre muchas | Multiselección buscable o selector de destinatarios | IDs separados por comas |
| Relación con otra entidad | Buscador contextual con etiqueta y dato desambiguador | `estudiante_id`, `grupo_id` o `pago_id` manual |
| Fecha | Selector de fecha con límites del año/periodo | Texto sin formato ni validación |
| Hora/bloque | Control horario o selector de bloque válido | Texto libre para horas |
| Estado de negocio | Lectura + acción de transición autorizada | Editar “activa/presente/publicado” como texto |
| Catálogo corto | Radios o select con opciones controladas | Placeholder como única definición de valores |
| Asistencia del grupo | Planilla con estados y acciones masivas | Un modal por estudiante |
| Calificaciones del grupo | Planilla contextual con validación y guardado | CRUD individual sin roster |
| Cobro de obligaciones | Lista seleccionable + distribución de importe + resumen | Crear aplicaciones de pago por ID |
| Archivo | Carga con progreso, formato y error; descarga autorizada | Escribir ruta, MIME o tamaño |
| Texto extenso | Editor limitado al contenido necesario | Mezclarlo con configuración técnica |
| Monto | Entrada numérica con moneda, límites y cálculos visibles | Totales y saldos escritos manualmente |
| Acción destructiva | Acción separada, confirmación con consecuencias y motivo si aplica | Botón genérico “Eliminar” en toda tabla |

## 2. Reglas para selectores relacionales

Todo selector de personas, grupos, matrículas, obligaciones o sesiones debe:

1. Buscar remotamente y no depender de los primeros 100 registros.
2. Filtrar por año, contexto, estado y elegibilidad.
3. Mostrar etiqueta útil: nombre + DNI/código/aula/curso/fecha según el caso.
4. Recuperar la etiqueta del valor actual aunque no aparezca en los resultados.
5. Limitarse al alcance del actor y del proceso.
6. Evitar opciones incompatibles antes de guardar.
7. Conservar texto y selección si otra validación falla.
8. Distinguir “sin resultados”, “sin permiso”, “error de carga” y “aún no se busca”.
9. No exponer campos personales innecesarios en la etiqueta.
10. Tener alternativa de teclado y foco predecible.

### Cascadas escolares

- Año → nivel → grado → sección/aula.
- Aula → asignaciones/cursos elegibles.
- Grupo/curso → competencias del mismo curso.
- Programación → capacidades/desempeños/instrumentos coherentes.
- Estudiante → matrícula vigente → obligaciones pendientes.
- Horario/aula → día → bloque → asignación disponible.

Al cambiar el padre se limpia o revalida la selección dependiente; nunca se conserva una relación incompatible oculta.

## 3. Campos que el sistema debe derivar

- Año y periodo del contexto.
- Docente actual en portales docentes.
- Estudiante actual en portal del estudiante.
- Dependiente seleccionado en portal familiar.
- Aula y curso desde la asignación o ficha.
- Fecha de registro y actor.
- Totales, saldos, vuelto, porcentajes, promedios y correlativos.
- Estado inicial y transiciones disponibles.
- Tipo MIME, tamaño y ubicación de archivos.

## 4. Patrones estructurales

### 4.1 Lista operativa

```text
Título + acción principal
Contexto y filtros esenciales
Resultados con etiquetas humanas y estado
Acción por fila según capacidad
Paginación / continuidad
Estado vacío con siguiente acción
```

Los filtros avanzados se revelan bajo demanda. La URL conserva los filtros útiles. Las columnas se priorizan para decidir, no para mostrar toda la tabla.

### 4.2 Ficha

```text
Identidad + estado + acción contextual
Resumen para decidir
Secciones o pestañas relacionadas
Historial/auditoría bajo demanda
```

No convertir cada relación en un modal aislado. Las fichas tienen URL y enlaces de ida/vuelta.

### 4.3 Proceso guiado

```text
Objetivo y progreso
Paso actual con 3–5 decisiones como máximo
Resumen contextual persistente
Revisión antes de confirmar
Resultado y siguiente acción
```

Solo se usa cuando hay dependencias entre pasos o confirmación transaccional. No convertir cualquier formulario en asistente.

### 4.4 Planilla editable

```text
Contexto del grupo/fecha/periodo
Acciones masivas seguras
Filas precargadas
Validación por celda y resumen de pendientes
Guardado del conjunto + estado de cambios
Cierre/publicación separado del borrador
```

Debe indicar cambios sin guardar y evitar pérdida al navegar.

### 4.5 Dashboard

```text
Pendientes y alertas accionables
Trabajo de hoy
Indicadores mínimos con enlace al detalle
Accesos a las tareas frecuentes
```

No es una colección de widgets ni una página de scroll infinito.

## 5. Estados y retroalimentación

| Estado | Requisito |
|---|---|
| Vacío inicial | Explica qué se puede crear o configurar y ofrece acción autorizada |
| Sin resultados | Conserva filtros y permite limpiarlos; no afirma que no existen datos |
| Carga | Mantiene estructura/contexto y evita saltos o bloqueos innecesarios |
| Error de campo | Junto al campo, con causa y solución; conserva entradas |
| Error de proceso | Explica qué no se confirmó y si hubo o no efectos |
| Sin permiso | No expone datos ni lo disfraza de lista vacía |
| Conflicto | Informa duplicado/cruce/cambio concurrente y permite revisar |
| Borrador | Visible, retomable y diferenciado de publicado |
| Éxito | Confirma efecto, resultado y siguiente paso |

## 6. Accesibilidad y uso real

- Navegación completa por teclado y orden de foco lógico.
- Labels persistentes; placeholder solo como ejemplo, nunca como etiqueta única.
- Errores anunciados y asociados al control.
- Iconos con nombre accesible cuando ejecutan acciones.
- No comunicar estados solo por color.
- Áreas de acción fáciles de alcanzar y separar de acciones destructivas.
- Alternativa móvil para tablas y planillas.
- Lectura comprensible para usuarios no técnicos.
- Objetivo WCAG 2.2 AA y evaluación con usuarios representativos.

## 7. Medición de usabilidad

Antes y después de cada flujo principal medir:

- Matricular un estudiante.
- Construir/publicar un horario.
- Tomar asistencia de una sesión.
- Registrar/publicar una libreta.
- Revisar entregas de una tarea.
- Registrar un cobro con varias obligaciones.
- Consultar información como estudiante/apoderado.

Métricas: finalización, tiempo, clics/pasos, errores, abandonos, solicitudes de ayuda y accesos indebidos bloqueados. La meta concreta se acuerda al redactar la spec de cada proceso.

## 8. Checklist anti-CRUD genérico

Antes de aceptar una pantalla, preguntar:

1. ¿Resuelve una tarea o solo edita una tabla?
2. ¿Evita IDs y texto libre para estados?
3. ¿Hereda contexto en vez de repetirlo?
4. ¿Muestra solo relaciones compatibles?
5. ¿Conecta con el paso anterior y siguiente?
6. ¿Permite captura masiva cuando el trabajo es repetitivo?
7. ¿Calcula lo que el sistema puede calcular?
8. ¿Conserva contexto y trabajo al volver o fallar?
9. ¿Tiene cierre explícito y auditoría cuando corresponde?
10. ¿La seguridad se mantiene al llamar directamente a la API?

Si una respuesta crítica es “no”, la pantalla no está terminada.
