# 00 — Diagnóstico verificado del sistema actual

> **Alcance:** lectura estática de `CRAMERFRONT` y `BACK-INTRANET-SCHOOL`. “Existe” no significa “verificado de extremo a extremo”.
> **Fecha:** 2026-12-07.

## 1. Dictamen

El sistema actual está **mal estructurado como producto escolar**, aunque tenga una base técnica aprovechable.

La interfaz reproduce el modelo de base de datos: catálogos, detalles, historiales y relaciones aparecen como destinos independientes. Los procesos que deberían estar conectados exigen abrir muchos menús, recordar IDs, elegir valores incompatibles y guardar fila por fila.

**[IMPORTANTE]** El problema no es la falta de más campos o más CRUDs. Es la ausencia de arquitectura por procesos, contexto, navegación relacional, autorización por alcance y reglas transaccionales.

## 2. Lo que sí es aprovechable

- Autenticación Bearer, token almacenado como hash en backend, expiración y usuarios inactivos bloqueados.
- Control de menú repetido en backend; la seguridad no depende únicamente de ocultar botones.
- Shell React con login, guard de sesión, sidebar, breadcrumbs, perfil y manejo básico de errores.
- Motor CRUD reutilizable y cliente HTTP centralizado.
- Esquema amplio para estructura académica, personas, matrícula, horarios, asistencia, evaluación, aula virtual y finanzas.
- Restricciones útiles de unicidad, auditoría básica y soft deletes.
- Numeración de comprobantes con bloqueo y deduplicación parcial de pagos.
- Bandeja básica de notificaciones y preferencias de canales.

Estas capacidades deben conservarse, pero no confundirse con procesos escolares completos.

## 3. Evidencia cuantitativa

| Evidencia | Resultado de la lectura | Consecuencia |
|---|---|---|
| Recursos registrados como CRUD | 48 | Cobertura de tablas, no de tareas |
| Operaciones CRUD escolares | 240 (`list/view/store/update/delete`) | Casi ninguna acción de proceso |
| Selectores genéricos | Primeros 100 registros, sin búsqueda remota | Personas fuera de la primera página quedan inaccesibles |
| Fuentes de selección etiquetadas solo por ID | 17 configuraciones | Usuario obligado a memorizar identificadores |
| Columnas `*_id` expuestas en configs | 71; pocas resuelven etiqueta relacionada | Tablas técnicas en lugar de información escolar |
| Campos de estado/tipo como texto libre | 23 detectados | Datos inconsistentes y reportes frágiles |
| Filtros declarados en los 48 CRUD | Ninguno | No hay vistas operativas por año, aula, fecha o estado |
| Dashboard | Placeholder sin datos | No existe puesto de trabajo por rol |
| Portales estudiante/apoderado | Sin funcionalidad real | Roles limitados a inicio vacío |
| Alcance por fila | Ausente | Permiso de menú equivale a acceso institucional amplio |

## 4. Problemas estructurales del frontend

### 4.1 Navegación orientada a tablas

`src/components/layout/Sidebar.tsx` y el seeder de menús presentan entidades como “Detalle de horarios”, “Aplicaciones de pago”, “Detalle de comprobante” o “Programación de competencias” como destinos independientes.

**Por qué está mal:** el usuario debe conocer el modelo relacional antes de poder matricular, programar, asistir, evaluar o cobrar.

### 4.2 No hay contexto académico persistente

No existe selección global de año, periodo, aula, grupo, curso o dependiente. Cada formulario vuelve a pedir relaciones y permite combinaciones incompatibles.

### 4.3 No hay navegación entre relaciones

Las celdas son texto y los detalles son modales. No se puede recorrer:

```text
Estudiante → Matrícula → Asistencia / Evaluación / Pagos
Aula → Curso/Grupo → Horario → Sesión → Asistencia
Tarea → Entregas → Revisión → Calificación
Obligación → Aplicaciones → Pago → Comprobante
Apoderado → Dependiente → Información autorizada
```

### 4.4 Router y breadcrumbs no representan entidades

`src/app/MenuRoute.tsx` resuelve rutas exactas de menú. No existen fichas enlazables con identidad propia ni rutas de proceso. `useBreadcrumbs.ts` reproduce el árbol administrativo, no la relación escolar.

### 4.5 Selectores que no resuelven el problema

`src/features/crud/useSelectOptions.ts` carga solo 100 registros sin filtros. Varios `config.ts` usan `labelField: 'id'`. No hay búsqueda remota, selección múltiple, cascadas, elegibilidad, desambiguación por DNI/aula ni representación confiable del valor actual fuera de la primera página.

### 4.6 Controles incorrectos o insuficientes

- Estados y tipos se escriben como texto.
- Horas de bloques se escriben como texto.
- Archivos se registran escribiendo ruta, MIME y tamaño.
- Booleanos y catálogos no aprovechan de forma sistemática checks, radios u opciones controladas.
- Asistencia y calificaciones abren un modal por estudiante.
- No hay grillas editables, repetidores, carga de archivos, campos derivados ni validación cruzada.

### 4.7 Formularios sin estructura de tarea

`CrudFormModal` utiliza una sola rejilla genérica. No hay secciones temáticas, visibilidad condicional, revisión previa, borradores, protección de cambios ni acciones de proceso.

## 5. Problemas estructurales del backend

### 5.1 API escolar principalmente CRUD

`routes/api.php` expone mantenimiento por fila. No existen acciones de negocio equivalentes a:

- Matricular, trasladar o retirar.
- Asignar carga docente o publicar horario.
- Registrar asistencia masiva o cerrar planilla.
- Publicar evaluación, cerrar periodo o calcular libreta.
- Entregar, revisar o calificar una actividad.
- Cobrar, conciliar, anular o emitir documento.
- Publicar comunicado o exportar reporte.

### 5.2 Autorización sin alcance

`CheckMenuPermission` verifica rol, ruta y acción, no propiedad ni asignación. Un docente autorizado puede operar sobre registros fuera de sus grupos si conoce los IDs. Los listados, lookups, exportaciones y archivos tampoco tienen alcance uniforme.

### 5.3 Escalada de privilegios

El mantenimiento de usuarios acepta roles sin comparar el privilegio del actor con el destino. Quien edita roles o sincroniza permisos puede afectar roles superiores o el propio. **[P0]**

### 5.4 Notificaciones mezcladas

La campana usa datos propios, pero la página de notificaciones consulta un listado administrativo global. El marcado individual no valida propietario. El mismo permiso no debe representar “ver mis notificaciones” y “ver las de todos”. **[P0]**

### 5.5 Relación apoderado–estudiante ausente

No existe forma fiable de saber qué estudiantes puede ver un apoderado. No deben habilitarse CRUD globales como sustituto del portal. **[P0]**

### 5.6 Modelo temporal inconsistente

- Grupos no tienen año ni vigencia de asignación docente.
- Horarios sí tienen año, por lo que pueden reutilizar grupos históricos de forma incorrecta.
- Matrícula depende de periodo y no hay una matrícula anual raíz clara.
- Sesión académica es única por grupo y fecha, impidiendo dos bloques del mismo curso en un día.
- Sesión académica y sesión de asistencia no están conectadas.

### 5.7 Integridad académica insuficiente

La base permite, salvo validación adicional no encontrada:

- Horario de un aula con grupo de otra aula.
- Asistencia de estudiantes no matriculados en ese contexto.
- Competencias de un curso programadas en otro.
- Capacidad, desempeño e instrumento de ramas distintas.
- Calificaciones de estudiantes ajenos al grupo.
- Fechas fuera de periodo o inicio posterior al fin.

### 5.8 Integridad financiera no transaccional

Pago, aplicaciones, comprobante y detalles pueden guardarse por llamadas independientes. Es posible intentar mezclar estudiantes, exceder montos, duplicar aplicaciones o producir totales incompatibles. **[P0]**

### 5.9 Historia editable y borrable

Historial de matrícula, calificaciones, ajustes de examen, pagos, aplicaciones y comprobantes tienen operaciones genéricas de edición/eliminación. La trazabilidad debe ser inmutable o modificable mediante reversas formales.

## 6. Riesgos priorizados

| Prioridad | Riesgo | Impacto |
|---|---|---|
| P0 | Escalada de privilegios en usuarios/roles | Toma de control administrativo |
| P0 | Sin alcance por registro | Acceso o modificación de datos ajenos |
| P0 | Notificación global y marcado sin propietario | Exposición de información personal |
| P0 | Sin vínculo apoderado–estudiante | Portal familiar inseguro o imposible |
| P0 | Operaciones financieras no transaccionales | Saldos y documentos incoherentes |
| P1 | Modelo temporal inconsistente | Historial académico incorrecto |
| P1 | Asistencia sin estados reales | No representa tardanza, falta o justificación |
| P1 | Evaluación sin escala, cierre ni consolidado | No produce resultados EBR confiables |
| P1 | Procesos fragmentados en CRUDs | Sistema prácticamente inutilizable en operación diaria |
| P1 | Archivos como cadenas de ruta | No hay entrega ni descarga real segura |
| P2 | Ausencia de reportes y comunicados | Gestión institucional incompleta |
| P2 | Documentación desactualizada | IAs implementan contratos equivocados |

## 7. Qué no debe hacerse

1. No agregar más opciones al sidebar para cada tabla nueva.
2. No resolver relaciones con campos de ID ni selects globales de 100 registros.
3. No dar permisos globales a docente, estudiante o apoderado para habilitar portales.
4. No construir dashboards agregando en frontend datos que el backend no puede autorizar.
5. No validar reglas críticas solo en React.
6. No borrar historia académica o financiera para “corregir” operaciones.
7. No crear endpoints nuevos sin especificación y aprobación.
8. No rediseñar visualmente antes de corregir arquitectura, procesos y seguridad.

## 8. Referencias principales auditadas

- Frontend: `src/app/router.tsx`, `src/app/MenuRoute.tsx`, `src/app/pageRegistry.tsx`, `src/components/layout/*`, `src/features/crud/*`, `src/features/*/config.ts`, `src/features/shared/useSelectOptions.ts`, `src/stores/auth.ts`.
- Backend: `routes/api.php`, `app/Http/Middleware/CheckMenuPermission.php`, `app/Services/*`, `app/Models/*`, `database/migrations/*`, `database/seeders/*`, `database/diagrams/diagram.plantuml`.
- Memoria: `.specify/memory/constitution.md`, `.specify/memory/backend-handoff.md`, `.specify/memory/ux-spec-protocol.md`.
