# 03 — Navegación, portales y puestos de trabajo

> La navegación sigue tareas y frecuencia de uso. No reproduce tablas ni concede permisos por sí misma.

## 1. Shell común

```text
Marca / inicio
Contexto académico (año y periodo; dependiente o rol activo si aplica)
Búsqueda global autorizada
Notificaciones propias
Perfil, seguridad y salida

Navegación principal del rol
Contenido de la tarea
```

### Reglas

1. Máximo orientativo de 5–7 destinos principales por grupo.
2. Catálogos se ubican en **Configuración**, no en el trabajo diario.
3. Notificaciones aparecen una sola vez: campana y bandeja propia.
4. No se muestran opciones técnicas de prueba en producción.
5. El menú visible se adapta al rol, pero la API vuelve a autorizar cada acción.
6. Un menú oculto no modifica permisos.

## 2. Navegación por rol

### Dirección / coordinación

| Destino | Contenido principal |
|---|---|
| Inicio | Matrícula, asistencia, logro, cobranza, alertas y aprobaciones |
| Académico | Años/periodos, estructura, asignaciones y horarios |
| Estudiantes | Búsqueda, fichas, matrícula, movimientos y familias |
| Asistencia | Panorama diario, excepciones y seguimiento |
| Evaluación | Avance, cierres, resultados y publicación |
| Gestión | Tesorería, comunicados y reportes según capacidad |
| Configuración | Catálogos y administración autorizada, fuera del flujo diario |

Dirección gerencial y administración técnica no reciben automáticamente los mismos permisos.

### Secretaría / gestión estudiantil

| Destino | Contenido principal |
|---|---|
| Inicio | Matrículas del día, expedientes incompletos y pendientes |
| Estudiantes | Búsqueda, ficha integral y vínculos familiares |
| Matrícula | Nueva matrícula, traslados, retiros y constancias |
| Asistencia | Excepciones, justificaciones y consultas autorizadas |
| Documentos | Expedientes, certificados y descargas permitidas |
| Comunicados | Publicación o consulta según capacidad |

No recibe calificaciones ni configuración financiera por tener acceso a estudiantes.

### Docente

| Destino | Contenido principal |
|---|---|
| Inicio | Sesiones de hoy, asistencia pendiente, entregas y próximas evaluaciones |
| Mis grupos | Aula, curso, estudiantes, horario y acciones del grupo |
| Calendario | Sesiones, actividades y disponibilidad |
| Asistencia | Planillas de sus grupos y correcciones autorizadas |
| Evaluación | Libretas, evidencias, publicación y cierres |
| Recursos | Tareas, materiales, entregas y revisión |
| Comunicados | Lectura y publicación a sus grupos si está autorizado |

No aparecen catálogos curriculares globales ni estudiantes de otros grupos.

### Estudiante

| Destino | Contenido principal |
|---|---|
| Inicio | Hoy, tareas pendientes, próximas evaluaciones y comunicados |
| Mi horario | Semana y sesiones del día |
| Mis cursos | Recursos, sesiones y actividades por curso |
| Tareas | Pendientes, entregadas, vencidas y revisadas |
| Calificaciones | Resultados publicados por periodo y curso |
| Asistencia | Resumen propio y justificaciones visibles |
| Comunicados | Bandeja institucional |

Nunca selecciona su propio `estudiante_id`; el servidor lo deriva de la cuenta.

### Apoderado

| Destino | Contenido principal |
|---|---|
| Inicio | Resumen del dependiente seleccionado y alertas |
| Horario y asistencia | Consulta por dependiente y periodo |
| Actividades | Tareas, entregas y evaluaciones visibles |
| Calificaciones | Resultados publicados |
| Pagos | Estado de cuenta, obligaciones, pagos y comprobantes autorizados |
| Comunicados | Bandeja y confirmación de lectura |

El selector de dependiente es contexto global. Al cambiarlo, todas las consultas y agregados cambian en servidor.

### Tesorería

| Destino | Contenido principal |
|---|---|
| Inicio | Cobros del día, caja, vencimientos y pendientes |
| Cobros | Buscar estudiante, seleccionar obligaciones y registrar cobro |
| Estado de cuenta | Obligaciones, saldos, pagos y comprobantes |
| Deudas | Vencidas, parciales, antigüedad y seguimiento |
| Caja | Apertura, movimientos, arqueo y cierre si aplica |
| Comprobantes | Consulta, descarga, anulación/reversa autorizada |
| Configuración | Tarifas y conceptos solo para capacidad específica |

No recibe calificaciones, asistencia detallada ni contenidos del aula.

### Administración técnica

| Destino | Contenido principal |
|---|---|
| Usuarios | Cuentas, perfiles y acceso, sin escalada de privilegios |
| Roles y permisos | Capacidades y alcances, protegidos por nivel |
| Auditoría | Eventos sensibles y accesos |
| Sistema | Configuración, salud y sesiones |

Opciones de prueba quedan fuera de producción o detrás de un entorno explícito.

## 3. Dashboards como puestos de trabajo

Cada inicio responde, en este orden:

1. **¿Qué necesita mi atención ahora?**
2. **¿Qué hago hoy?**
3. **¿Qué pendientes puedo cerrar?**
4. **¿Dónde continúo el trabajo frecuente?**

No llenar con indicadores sin acción. Cada tarjeta o alerta conduce a la lista o proceso ya filtrado. Los agregados se calculan en backend con el mismo alcance que sus detalles.

## 4. Navegación por entidad

### Ficha del estudiante

```text
Resumen: identidad, matrícula actual, aula y estado
├── Familia y contactos
├── Matrícula y movimientos
├── Asistencia
├── Evaluación publicada o autorizada
├── Actividades
├── Estado de cuenta, solo con capacidad financiera
├── Documentos
└── Historial y auditoría autorizada
```

Las pestañas se filtran por capacidad y alcance. No son permisos.

### Ficha del grupo/curso

```text
Año + aula + curso + docente + estado
├── Estudiantes matriculados
├── Horario y sesiones
├── Asistencia
├── Evaluación
├── Recursos y tareas
└── Historial de asignaciones
```

### Ficha de tarea

```text
Tarea y contexto del grupo
├── Instrucciones y archivos
├── Entregas por estudiante
├── Revisión y retroalimentación
├── Vinculación con evaluación
└── Publicación e historial
```

### Estado de cuenta

```text
Estudiante + año + responsable autorizado
├── Obligaciones y saldos
├── Selección para cobro
├── Pagos y aplicaciones
├── Comprobantes
└── Ajustes o reversas auditadas
```

## 5. Breadcrumbs y deep links

Los breadcrumbs representan el contexto real:

- `Año 2026 / 4.º B / Matemática / Sesión 12`
- `Estudiantes / Nombre / Matrícula 2026`
- `Tesorería / Estado de cuenta / Nombre / Comprobante`

Requisitos:

- Toda ficha importante tiene URL propia.
- Filtros, pestaña y contexto útil sobreviven a volver atrás.
- Después del login se recupera el destino solicitado si sigue autorizado.
- Un ID en URL no concede acceso; backend valida el alcance.
- Los recursos no autorizados no revelan datos por diferencias de error.

## 6. Búsqueda global

La búsqueda se limita a entidades que el usuario puede abrir. Resultados agrupados por tipo y con etiqueta contextual. No mostrar estudiantes, pagos o documentos de otros alcances. Las búsquedas auxiliares de formularios usan la misma regla.

## 7. Navegación secundaria y catálogos

Se retiran del flujo principal: días, tipos de recurso, tipos de movimiento, tablas de detalle, aplicaciones de pago, archivos de entrega, correlativos, historiales y configuración curricular. Se accede a ellos desde:

- La ficha o proceso que los utiliza.
- Configuración académica/financiera autorizada.
- Auditoría, cuando corresponda.

## 8. Móvil

- Acciones del día antes que reportes densos.
- Fichas por secciones en lugar de tablas anchas.
- Planillas con alternativa de captura por estudiante sin perder guardado conjunto.
- Navegación y controles accesibles por teclado y tacto.
- Sin desplazamiento horizontal como única forma de operar.

## 9. Manifiesto de rutas obligatorio

Antes de implementar navegación nueva se mantiene una tabla con:

`ruta → componente → dominio → capacidad → alcance → contexto → breadcrumbs → consultas auxiliares → estados`.

No se permiten destinos permitidos que terminen en placeholder sin que estén marcados explícitamente como fuera de alcance.
