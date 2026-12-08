# Spec rectora — Intranet EBR Colegio Cramer

> Documento estructural. No define código, colores, medidas ni tratamiento visual.

## 1. Alcance, Modelo Mental y Pareto

### Propósito único

Organizar la intranet alrededor del trabajo escolar real: gestionar personas, matricular, asignar docentes, construir horarios, desarrollar sesiones, registrar asistencia, evaluar por competencias, administrar aprendizaje virtual, cobrar, comunicar y consultar resultados.

### Modelo mental

- El usuario piensa en **año lectivo, nivel, grado, sección, curso, estudiante, docente y fecha**, no en tablas ni claves foráneas.
- Dirección y coordinación trabajan por institución y periodos.
- Secretaría trabaja por estudiante, familia y matrícula.
- Docentes trabajan por sus grupos, sesiones y pendientes.
- Estudiantes trabajan por sus cursos y actividades.
- Apoderados trabajan por un dependiente seleccionado.
- Tesorería trabaja por estado de cuenta, obligación, pago, caja y comprobante.

### 20% de tareas que debe dominar la experiencia

1. Encontrar un estudiante y consultar su situación completa.
2. Matricular o actualizar una matrícula sin reconstruir datos relacionados.
3. Consultar el trabajo del día y los pendientes del rol autenticado.
4. Tomar asistencia de una planilla precargada.
5. Registrar y publicar evaluaciones de un grupo.
6. Revisar entregas y actividades pendientes.
7. Cobrar obligaciones pendientes y emitir comprobante.
8. Consultar horario, comunicados y estado académico desde los portales.

Catálogos, tablas hijas, historiales técnicos y configuración quedan en navegación secundaria o dentro del proceso que los utiliza.

### Fuera de alcance inicial

- Personalizaciones visuales por usuario.
- Funciones especulativas sin proceso definido.
- Exámenes en línea completos antes de resolver identidad, grupos y evaluación básica.
- Integraciones externas no confirmadas.
- Automatización que oculte decisiones académicas o financieras sin revisión.

## 2. Maquetación Estructural General

```text
SHELL INSTITUCIONAL
├── Contexto: año y periodo + identidad/rol activo
├── Navegación principal por tareas del rol
├── Accesos transversales: búsqueda, notificaciones y perfil
└── Puesto de trabajo
    ├── Inicio del rol: hoy, pendientes, alertas y accesos principales
    ├── Proceso o ficha
    │   ├── Identificación y estado
    │   ├── Datos esenciales
    │   ├── Relaciones y documentos
    │   ├── Historial y acciones permitidas
    │   └── Siguiente paso explícito
    └── Configuración secundaria, solo para roles autorizados

CONEXIONES PRINCIPALES
Persona ↔ Matrícula ↔ Aula ↔ Grupo/Curso ↔ Docente
Grupo/Curso ↔ Horario ↔ Sesión ↔ Asistencia
Grupo/Curso ↔ Actividad ↔ Entrega ↔ Evaluación
Estudiante ↔ Obligación ↔ Aplicación de pago ↔ Pago ↔ Comprobante
Apoderado ↔ Dependientes ↔ Información autorizada
```

- **Proximidad y región común:** los datos y acciones de una misma entidad viven en su ficha.
- **Conectividad uniforme:** las relaciones escolares se recorren mediante enlaces y procesos, no mediante IDs copiados.
- **Chunking:** cada vista separa contexto, contenido principal, relaciones y acciones.
- **Divulgación progresiva:** catálogos y detalles técnicos no compiten con la tarea principal.

## 3. Inventario de Dominios y Decisiones

| Dominio | Responsabilidad | No debe contener |
|---|---|---|
| Identidad y acceso | Cuentas, perfiles, roles, alcance y sesiones | Reglas de notas o pagos |
| Estructura académica | Años, periodos, niveles, grados, secciones, aulas, cursos y bloques | Operación diaria de docentes |
| Personas y familias | Estudiantes, apoderados, vínculos y contactos | Notas o cobros duplicados |
| Admisión y matrícula | Expediente, vacantes, matrícula anual, traslados y retiros | Edición suelta de historial |
| Asignación y horarios | Carga docente, grupos por vigencia, disponibilidad y publicación | Celdas sueltas sin contexto |
| Operación de aula | Sesiones, asistencia, justificaciones y seguimiento | CRUD individual por estudiante |
| Evaluación EBR | Currículo, competencias, evidencias, calificación y cierres | Configuración global para todos los roles |
| Aula virtual | Recursos, tareas, entregas, revisiones y exámenes | Rutas de archivo escritas a mano |
| Tesorería | Tarifas, obligaciones, cobros, saldos, caja y comprobantes | Operaciones financieras no transaccionales |
| Comunicación | Comunicados, audiencias, entrega y lectura | Listado global de notificaciones personales |
| Reportes | Consultas y exportaciones con el mismo alcance | Consultas que ignoren permisos |
| Administración técnica | Usuarios, roles, auditoría y configuración del sistema | Opciones de prueba en producción |

### Decisiones rectoras

1. **[IMPORTANTE]** Separar navegación, capacidad de negocio y alcance de datos.
2. **[IMPORTANTE]** Año lectivo y periodo son contexto, no campos que el usuario repite en cada formulario.
3. **[IMPORTANTE]** Una entidad relacionada se selecciona por búsqueda contextual y etiqueta comprensible.
4. **[IMPORTANTE]** Los procesos con varios registros se confirman como una unidad transaccional.
5. **[IMPORTANTE]** Historiales, calificaciones publicadas y documentos financieros no se borran como catálogos.
6. **[DECISIÓN]** Confirmar matrícula anual como raíz frente a la matrícula por periodo actual.
7. **[DECISIÓN]** Confirmar escala y reglas de evaluación por nivel, consolidación y recuperación.
8. **[DECISIÓN]** Confirmar si una persona con varios perfiles usa roles múltiples o un rol activo seleccionable.
9. **[DECISIÓN]** Confirmar apertura/cierre de caja y obligación de comprobante electrónico externo.

## 4. Contrato de Flujo, Estados y Robustez

Todo proceso debe especificar y probar:

- **Vacío/primer uso:** explica la siguiente acción mediante la propia estructura y ofrece el primer paso autorizado.
- **Carga/transición:** mantiene el contexto visible y comunica progreso sin bloquear innecesariamente.
- **Entrada/error:** conserva lo ingresado, señala el campo o relación inválida y explica cómo resolverlo.
- **Incompleto:** distingue borrador, pendiente, revisión, publicación y cierre cuando existan.
- **Éxito/cierre:** confirma qué ocurrió, muestra el resultado y ofrece la siguiente acción relacionada.
- **Sin permiso:** no filtra datos ni presenta una pantalla vacía como si no existieran registros.
- **Conflicto:** evita duplicados, detecta cambios concurrentes y permite revisar antes de reintentar.
- **Fuera de contexto:** impide combinar años, aulas, cursos, estudiantes o dependientes incompatibles.

## 5. Checklist de Auditoría Teórica

- La navegación se basa en tareas y no reproduce el esquema relacional.
- No hay más de 5–7 destinos principales por grupo sin una razón justificada.
- La acción principal es única y las acciones destructivas quedan separadas.
- La interfaz evita memoria de trabajo: no exige recordar IDs, pasos previos ni estados escritos a mano.
- La complejidad se absorbe mediante valores derivados, filtros dependientes, cálculos y validaciones del sistema.
- Las tareas repetitivas admiten captura continua o edición en lote, no un modal por alumno.
- La información se revela progresivamente y conserva el contexto al volver.
- Cada proceso tiene inicio, revisión, confirmación y cierre inequívocos.
- Seguridad y privacidad se verifican en servidor, no por apariencia de la interfaz.
