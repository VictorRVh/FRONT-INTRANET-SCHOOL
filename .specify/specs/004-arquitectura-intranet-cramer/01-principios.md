# 01 — Principios no negociables

> Estos principios gobiernan todas las especificaciones y tareas. Una solución visualmente atractiva que los incumple se considera incorrecta.

## A. Arquitectura de producto

### P01 — Procesos, no tablas

**[IMPORTANTE]** La unidad de diseño es la tarea escolar: matricular, asignar, programar, asistir, evaluar, revisar, cobrar o comunicar. Las tablas hijas no se convierten automáticamente en módulos.

### P02 — Una sola fuente de verdad por concepto

Cada concepto tiene dueño: año/periodo en contexto académico; identidad en usuarios/perfiles; estudiante–apoderado en familias; saldo en tesorería; estado de publicación en el agregado correspondiente. No duplicar cálculos ni estados en pantallas.

### P03 — Contexto antes que repetición

Año, periodo, rol activo y dependiente se heredan del contexto. Aula, curso y grupo se derivan de la ficha o del proceso. Nunca pedir de nuevo un dato que el sistema ya conoce.

### P04 — Relaciones navegables

Toda referencia visible debe tener etiqueta humana y, cuando sea útil, enlace a la ficha autorizada. Un ID es identificador técnico, nunca contenido principal de trabajo.

### P05 — Complejidad asumida por el sistema

Aplicar la Ley de Tesler: cascadas, elegibilidad, valores por defecto, cálculos, correlativos, totales, vacantes y conflictos los resuelve el sistema. No trasladar esa carga a secretaría, docentes o familias.

### P06 — Vertical slices completos

Cada entrega incluye regla, transacción, autorización, contrato, interfaz, navegación y pruebas del proceso. No declarar un módulo terminado por tener listado y formulario.

### P07 — Backend como autoridad

Frontend guía y previene errores; backend valida invariantes, permisos, alcance, estados y montos. Saltarse la UI no debe permitir una operación inválida.

### P08 — Contratos explícitos

No inventar endpoints, campos ni respuestas. Toda capacidad nueva se documenta con entrada, salida, errores, permisos, alcance, transacción y efectos secundarios antes de implementarse.

## B. Experiencia de usuario

### P09 — Reconocimiento antes que memoria

No exigir recordar IDs, nombres exactos, códigos de estado, orden de creación de tablas ni datos de una pantalla anterior.

### P10 — Control adecuado al tipo de decisión

Checkbox para booleanos independientes; radios para pocas opciones excluyentes; selector buscable para relaciones; checks para conjuntos; planilla para captura repetitiva; carga de archivo para archivos. La matriz completa está en `05-ux-y-controles.md`.

### P11 — Una acción principal por vista

La tarea dominante tiene una acción clara. Las secundarias se agrupan y las destructivas se separan. No presentar muchas acciones equivalentes sin jerarquía.

### P12 — Divulgación progresiva

Mostrar primero los datos que permiten decidir. Configuración avanzada, auditoría y metadatos quedan disponibles bajo demanda, sin invadir la tarea.

### P13 — Grupos pequeños y significativos

Aplicar chunking y Gestalt: identidad, contacto, relación académica, fechas y estado se agrupan. Nunca una pared plana de campos ni un menú con decenas de opciones equivalentes.

### P14 — Captura continua para trabajo repetitivo

Asistencia, notas, revisión de entregas y aplicación de pagos usan planillas o listas editables con guardado del conjunto. Un modal por alumno es una solución rechazada.

### P15 — Prevención antes que corrección

Desactivar o explicar opciones incompatibles, limitar fechas y montos, detectar duplicados y conflictos antes de confirmar. Los mensajes de error no sustituyen una buena restricción contextual.

### P16 — Conservación del trabajo

Al fallar una validación o petición se conservan los datos y la posición. Al volver de una ficha se conservan filtros, página, contexto y pestaña. Cambios sin guardar requieren protección explícita.

### P17 — Estados comprensibles

Todo proceso contempla vacío, carga, error, incompleto, sin permiso y éxito. El estado final confirma resultado y siguiente paso; no limitarse a cerrar un modal.

### P18 — Accesibilidad como requisito

Objetivo WCAG 2.2 AA: teclado, foco visible, etiquetas, instrucciones, errores asociados, contraste, lectura por tecnologías de asistencia y alternativa móvil a tablas anchas. No depender solo del color o de iconos sin nombre.

### P19 — Copy funcional

Etiquetas cortas con vocabulario escolar. Prohibidos párrafos obvios, nombres técnicos como “aplicación de pago” en la acción principal y mensajes que culpan al usuario.

### P20 — Diseño profesional sobrio

La jerarquía nace del contenido, el orden y el espacio, no de decoración. La fase estructural no define colores ni medidas. En implementación se respeta la constitución visual del proyecto.

## C. Datos y reglas de negocio

### P21 — Tiempo explícito

Toda asignación, matrícula, horario y publicación tiene vigencia. Un cambio presente no reescribe el pasado.

### P22 — Estados controlados

Estados, tipos, parentescos, medios de pago y niveles de logro pertenecen a catálogos o enums documentados. Texto libre solo para contenido realmente libre.

### P23 — Unidades transaccionales

Matrícula completa, cobro, publicación de horario, cierre de asistencia y cierre de evaluación se confirman como un todo o no se confirman. Nada de éxitos parciales silenciosos.

### P24 — Historia no destructiva

Historiales, notas publicadas, asistencia cerrada, pagos y comprobantes se corrigen mediante ajustes, reaperturas autorizadas o reversas. No edición/borrado genérico sin rastro.

### P25 — Auditoría con propósito

Registrar actor, fecha, acción, entidad, contexto, valores anterior/nuevo y motivo cuando sea sensible. La auditoría no sustituye permisos ni reglas.

### P26 — Datos mínimos

Cada rol recibe solo los campos necesarios. Tesorería no necesita notas; docentes no necesita finanzas; apoderados solo dependientes; dirección gerencial no necesita administración técnica por defecto.

### P27 — Archivos como recursos seguros

El sistema gestiona carga, tipo, tamaño, almacenamiento, propiedad, descarga y auditoría. El usuario nunca escribe rutas, MIME o tamaño.

### P28 — Reportes con el mismo alcance

Un listado, un dashboard, una exportación y una descarga deben aplicar las mismas políticas. No crear agregados globales y ocultarlos solo en frontend.

## D. Seguridad y calidad

### P29 — Navegación ≠ permiso ≠ alcance

- **Navegación:** qué destino se muestra.
- **Capacidad:** qué operación puede ejecutar.
- **Alcance:** sobre qué registros y campos.
- **Contexto:** bajo qué año, grupo o dependiente.

Ocultar un menú no debe revocar accidentalmente una capacidad ni mover un menú cambiar seguridad.

### P30 — Denegar por defecto

Sin perfil, vínculo, asignación o alcance válido no hay acceso. Nunca recurrir a datos globales como fallback.

### P31 — Privilegio administrado por separado

Mantener usuarios no implica poder asignar cualquier rol. Editar roles y permisos exige frontera de privilegio, protección de roles de sistema y auditoría.

### P32 — Pruebas negativas obligatorias

No basta comprobar que el autorizado obtiene 200. Probar que otro docente, estudiante, apoderado o rol no puede listar, ver, crear, modificar, exportar ni descargar fuera de su alcance.

### P33 — Calidad medible

Usar ISO/IEC 25010 como marco de idoneidad funcional, fiabilidad, usabilidad, rendimiento, seguridad, mantenibilidad y portabilidad. Cada entrega define evidencia, no solo opiniones.

### P34 — Usabilidad verificable

Usar ISO 9241-11 como guía de eficacia, eficiencia y satisfacción en contexto de uso. Medir al menos: tarea completada, errores, pasos, tiempo y necesidad de ayuda en los procesos críticos.

### P35 — Seguridad gestionada

Usar ISO/IEC 27001 como referencia de control de acceso, gestión de riesgos, registro, respaldo y mejora. **No implica certificación ni reemplaza una evaluación formal.**

### P36 — Simplicidad operativa

KISS y YAGNI: no microservicios, motores de reglas, event sourcing o abstracciones nuevas sin necesidad demostrada. Laravel modular, políticas claras, servicios de proceso y React por features son suficientes para la etapa actual.

## E. Regla de conflicto

Si una decisión rápida contradice estos principios, se detiene y se escala al usuario. La velocidad no justifica acceso inseguro, datos incoherentes ni una interfaz que exija conocer la base de datos.
