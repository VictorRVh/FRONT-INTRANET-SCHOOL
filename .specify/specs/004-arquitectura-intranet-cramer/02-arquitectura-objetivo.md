# 02 — Arquitectura objetivo

> Arquitectura modular monolítica. No introduce microservicios ni infraestructura innecesaria.

## 1. Vista general

```text
EXPERIENCIA POR ROL
├── Portales y puestos de trabajo
├── Procesos / casos de uso
├── Fichas y navegación contextual
└── Componentes UI compartidos, sin reglas escolares

APLICACIÓN
├── Consultas y listados con contexto + alcance
├── Comandos de proceso transaccionales
├── Selectores auxiliares limitados al mismo alcance
├── Reportes y exportaciones autorizadas
└── Contratos y errores uniformes

DOMINIO
├── Año, periodo y estructura académica
├── Identidad, perfiles y vínculos familiares
├── Matrícula y movimientos
├── Asignación docente y horarios
├── Sesiones y asistencia
├── Evaluación EBR
├── Aula virtual
├── Tesorería
└── Comunicación

INFRAESTRUCTURA
├── Persistencia y migraciones reversibles
├── Policies / reglas de alcance
├── Archivos privados
├── Auditoría
├── Colas y notificaciones cuando sean necesarias
└── Pruebas, logs, métricas y respaldos
```

## 2. Dominios y conexiones

| Dominio | Agregados principales | Conexiones obligatorias |
|---|---|---|
| Contexto académico | Año lectivo, periodo, calendario | Toda operación académica y financiera |
| Identidad | Usuario, perfiles, roles, sesiones | Docente, estudiante, apoderado y alcance |
| Estructura | Nivel, grado, sección, aula, curso, bloque | Matrícula, grupos, horarios y tarifas |
| Familias | Estudiante, apoderado, vínculo | Portal, contactos y comunicaciones |
| Matrícula | Matrícula anual, asignación de aula, movimiento | Vacantes, historial, obligaciones y asistencia |
| Planificación | Asignación académica, disponibilidad, horario | Docente, aula, curso, sesiones |
| Operación | Sesión de clase, asistencia, justificación | Horario, matrícula, alertas y reportes |
| Evaluación | Programación, evidencia, calificación, cierre | Grupo, competencia, actividad y libreta |
| Aula virtual | Recurso, tarea, entrega, revisión, examen | Sesión, grupo, archivo y evaluación |
| Tesorería | Tarifa, obligación, pago, comprobante, caja | Matrícula, estudiante y estado de cuenta |
| Comunicación | Comunicado, audiencia, entrega, lectura | Eventos académicos y financieros |

## 3. Modelo temporal rector

### 3.1 Año y periodo

- El año lectivo define vigencia institucional y calendario.
- El periodo organiza evaluación y seguimiento; no debe duplicar automáticamente la matrícula anual.
- El contexto activo se obtiene del servidor y puede cambiar solo a años autorizados.
- Los datos históricos son de lectura salvo una capacidad explícita de reapertura.

### 3.2 Matrícula

**[DECISIÓN]** Se propone una **matrícula anual** como raíz:

```text
Matrícula anual
├── Estudiante + año + estado
├── Asignación actual de aula
├── Movimientos: inscripción, traslado, retiro, reactivación
├── Documentos y vínculos familiares
└── Obligaciones generadas según tarifa/cronograma
```

La evaluación y asistencia consultan la matrícula vigente y el periodo, sin crear una matrícula nueva por trimestre. Si Cramer realmente matricula por periodo, debe documentarse la excepción antes de migrar.

### 3.3 Asignación académica

La relación aula–curso–docente necesita año, periodo o rango de vigencia. No debe ser un `docente_id` permanente en un grupo reutilizado por años.

```text
Asignación académica
= año + aula + curso + docente + vigencia + carga esperada + estado
```

La tutoría de aula es una asignación distinta del curso.

### 3.4 Horario y sesión

```text
Horario publicado por año/aula/versión
└── Celdas: día + bloque + asignación académica
    └── Ocurrencia/sesión de clase en una fecha concreta
        ├── Contenidos y recursos
        ├── Asistencia del grupo
        └── Actividades/evaluaciones asociadas
```

Una sesión académica y una sesión de asistencia no deben ser cadenas independientes. La fecha y el bloque identifican la ocurrencia común.

## 4. Autorización objetivo

### 4.1 Tres ejes

```text
¿Puede ejecutar la capacidad? + ¿Sobre qué alcance? + ¿En qué estado/contexto?
```

Ejemplos:

- `asistencia.registrar` sobre grupos asignados y sesiones abiertas.
- `evaluacion.publicar` sobre grupos asignados antes del cierre.
- `matricula.confirmar` sobre año operativo y expedientes completos.
- `pago.anular` sobre caja autorizada con motivo y auditoría.
- `portal.familiar.consultar` solo sobre dependientes vinculados.

### 4.2 Alcances

| Alcance | Regla |
|---|---|
| Institucional | Todo el colegio, solo para funciones que lo requieran |
| Año/periodo | Limitado al contexto autorizado |
| Asignado | Grupos/aulas/cursos asignados al docente o área |
| Propio | Perfil, matrículas y actividad del usuario autenticado |
| Dependientes | Estudiantes vinculados y vigentes al apoderado |
| Financiero | Identidad académica mínima + datos financieros autorizados |

### 4.3 Navegación desacoplada

El menú es presentación. Las capacidades no deben depender de `es_visible` ni de la posición del padre. Las URLs pueden cambiar sin reescribir reglas de negocio; se recomienda una clave estable de módulo/capacidad.

## 5. Aplicación y comandos de proceso

Además del CRUD para catálogos simples, los procesos requieren operaciones explícitas. Nombres conceptuales, **no endpoints aprobados**:

- `confirmarMatricula`, `trasladarEstudiante`, `retirarEstudiante`.
- `asignarDocente`, `publicarHorario`, `crearNuevaVersionHorario`.
- `abrirSesion`, `guardarPlanillaAsistencia`, `cerrarAsistencia`.
- `guardarLibreta`, `publicarCalificaciones`, `cerrarPeriodo`.
- `publicarTarea`, `entregarTarea`, `revisarEntrega`.
- `generarObligaciones`, `registrarCobro`, `anularComprobante`.
- `publicarComunicado`, `confirmarLectura`.

Cada comando define: actor, capacidad, alcance, precondiciones, entrada, invariantes, transacción, salida, eventos, auditoría y errores.

## 6. Consultas y selectores

Los selectores no deben reutilizar sin más listados administrativos globales. Requieren consultas auxiliares:

- Búsqueda remota con texto mínimo y límite.
- Filtro por año, aula, grupo, elegibilidad y estado.
- Etiqueta compuesta: nombre + dato que desambigua.
- Valor actual recuperable aunque no esté en la primera página.
- Mismo alcance que el comando que consumirá la selección.
- Sin campos sensibles innecesarios.

Ejemplos: estudiantes elegibles para matrícula; docentes disponibles para un bloque; obligaciones pendientes de un estudiante; grupos asignados al docente actual.

## 7. Frontend objetivo

### 7.1 Organización por features

Cada dominio contiene su página, componentes de proceso, contratos y pruebas. Los componentes atómicos permanecen compartidos y desconocen reglas escolares.

### 7.2 Tipos de vista

- Puesto de trabajo por rol.
- Lista operativa con filtros y contexto persistente.
- Ficha de entidad con relaciones e historial.
- Proceso guiado para operaciones compuestas.
- Planilla editable para captura repetitiva.
- Configuración secundaria para catálogos.

### 7.3 Contexto y URLs

El contexto y las fichas deben ser enlazables. La URL conserva destino, identificador técnico, pestaña y filtros útiles; el estado autoritativo sigue en servidor. Al volver atrás no se reinicia el trabajo.

## 8. Eventos y comunicaciones

Los eventos nacen de cambios confirmados, no de botones de prueba:

- Falta o tardanza registrada → notificación según preferencia y política.
- Tarea publicada → aviso a estudiantes del grupo.
- Entrega revisada → aviso al estudiante.
- Calificaciones publicadas → disponibilidad en portal, sin exponer borradores.
- Obligación vencida → aviso al responsable autorizado.
- Comunicado publicado → entregas por audiencia y registro de lectura.

Usar procesamiento asíncrono solo cuando el volumen o canal lo justifique; mantener idempotencia y registro de reintentos.

## 9. Reportes

Los reportes se construyen como consultas de lectura del dominio, con filtros, alcance y definición de indicadores. No duplicar cálculos de promedios, saldos o porcentajes en React. Toda exportación registra actor y contexto cuando contenga datos personales.

## 10. Decisiones que no deben tomarse por defecto

- No migrar a microservicios.
- No añadir un segundo sistema de permisos paralelo sin resolver el legado.
- No borrar datos actuales para adaptar el modelo.
- No exponer endpoints genéricos a portales.
- No hacer dashboards calculando datos globales en el navegador.
- No introducir una librería o dependencia sin aprobación del proyecto.
