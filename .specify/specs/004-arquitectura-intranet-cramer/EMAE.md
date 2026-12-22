# EMAE — Intranet Colegio Cramer

**Expediente Maestro de Arquitectura y Especificación**  
**Estado:** BORRADOR para aprobación institucional  
**Versión:** 1.0 · **Fecha de revisión:** 2026-12-14  
**Ámbito:** institución educativa privada peruana, EBR primaria y secundaria.  
**Regla de uso:** este documento diseña el destino; no autoriza código, migraciones ni endpoints.

## Autoridad y lectura mínima

1. La normativa peruana vigente y las decisiones aprobadas por Cramer prevalecen.
2. Este EMAE es la **única fuente rectora funcional, de procesos y datos objetivo**.
3. `.specify/memory/constitution.md` rige la implementación técnica y visual.
4. Las specs de módulos detallan este EMAE; no pueden contradecirlo.
5. Los documentos `00`–`07`, `plan`, `tasks` y `backlog` de esta carpeta quedan como **anexos históricos/ejecutivos**. No son lectura obligatoria ni fuentes paralelas de arquitectura.
6. El código actual evidencia lo existente, no define el destino.

Cuando una norma cambie, se registra una versión nueva y se especifica su impacto. No se reescribe silenciosamente el historial.

---

## 00. Constitución del producto

### Propósito

Operar la trayectoria escolar completa del estudiante en Cramer, sin que usuarios ni IA deban integrar tablas manualmente.

### Alcance

- Primaria: grados 1.°–6.°, ciclos III, IV y V.
- Secundaria: grados 1.°–5.°, ciclos VI y VII.
- Gestión privada: admisión, matrícula, pensiones y comunicación con familias.
- Español y moneda peruana como configuración institucional; catálogos curriculares MINEDU versionados.

### Fuera del núcleo inicial

Inicial, EBA/EBE, bachillerato internacional, multisede, exámenes en línea, banco de preguntas, orden de mérito, integraciones automáticas con SIAGIE/SUNAT/WhatsApp/FCM y microservicios. Se agregan solo por necesidad aprobada.

### Reglas innegociables

1. **Perú, no un modelo extranjero:** no GPA, K–12, A–F, semesters ni libreta por asignatura como sustituto de competencias.
2. **Año lectivo como contexto:** toda operación escolar pertenece a un año; periodos organizan evaluación, no duplican matrícula.
3. **Persona única:** identidad, cuenta, perfiles y roles no son copias independientes de nombres/documentos.
4. **Procesos, no CRUD:** el CRUD queda para catálogos; las operaciones compuestas son transaccionales.
5. **Evaluación por competencias:** evidencias + criterios + juicio docente; no promedio automático de notas para cerrar competencias.
6. **Autorización real:** capacidad + alcance + estado, validada en Laravel. El menú solo presenta opciones.
7. **Historia preservada:** movimientos, publicaciones, cierres, cobros y correcciones sensibles son auditables; nada de borrado genérico.
8. **Privacidad de menores:** minimización, finalidad, acceso restringido y archivos privados desde el diseño.
9. **Monolito modular KISS:** React + Laravel + MySQL actuales; sin microservicios, repositorios ni capas innecesarias.
10. **Trazabilidad:** toda funcionalidad nace de una necesidad/norma y termina en una prueba.

---

## 01. Dominio peruano y normativa de referencia

Fuentes oficiales consultadas el 2026-12-14. Su inclusión no reemplaza la revisión anual ni institucional.

| ID | Fuente | Aplicación al sistema |
|---|---|---|
| N-001 | [Ley 28044, Ley General de Educación](https://www.gob.pe/institucion/congreso-de-la-republica/normas-legales/118378-28044) | EBR, evaluación formativa e instituciones privadas. |
| N-002 | [RM 281-2016-MINEDU y portal del CNEB](https://minedu.gob.pe/curriculo/actualizacion.php) | Perfil de egreso, ciclos, áreas, competencias, capacidades, estándares y enfoques. |
| N-003 | [RVM 094-2020-MINEDU](https://www.gob.pe/institucion/minedu/normas-legales/541161-094-2020-minedu) + [RVM 048-2024-MINEDU](https://www.gob.pe/institucion/minedu/normas-legales/5518274-048-2024-minedu) | Evaluación, registro, informe de progreso, promoción y recuperación. |
| N-004 | [RM 501-2025-MINEDU](https://www.gob.pe/institucion/minedu/normas-legales/7380466-501-2025-minedu) | Norma Técnica del Año Escolar 2026 para II. EE. públicas y privadas. Las reglas anuales se configuran por año, no se copian a otros años. |
| N-005 | [Base legal SIAGIE](https://siagie.minedu.gob.pe/baselegal) | Nómina de matrícula, actas y trayectoria. Se prevé salida interoperable; no se inventa una API pública. |
| N-006 | Ley 29733 + [DS 016-2024-JUS](https://www.gob.pe/institucion/anpd/normas-legales/6554453-n-016-2024-jus), vigente desde 2025-03-31 | Datos personales, menores, finalidad, minimización, seguridad y derechos ARCO. |

Cada registro normativo conserva: fuente, URL oficial, publicación, vigencia, año/ámbito, artículos aplicados, fecha de verificación y norma sustituida.

### Reglas EBR que sí quedan fijadas para el diseño actual

- Se evalúa **cada competencia desarrollada y evaluada explícitamente**, no una nota de área escrita por el docente.
- Escala oficial: **AD** logro destacado, **A** logro esperado, **B** en proceso, **C** en inicio.
- El nivel de una competencia se determina mediante evidencias relevantes, instrumentos y criterios de evaluación.
- El cierre anual toma el **último nivel de logro registrado en el último periodo trabajado**, no el promedio de periodos.
- Al terminar el año, todas las competencias previstas deben tener nivel de logro.
- Cramer puede configurar bimestres, trimestres o semestres; su operación actual con bimestres se respeta sin imponerla a otros años.
- Conclusiones descriptivas obligatorias: primaria para **B/C**; secundaria para **C**. Para **C en dos o más periodos consecutivos**, se sustenta la falta de avance. En inclusión se registran apoyos y ajustes razonables cuando corresponda.
- Las competencias adicionales institucionales se permiten si pertenecen al PCI y se distinguen de las del CNEB.
- Las reglas de promoción, permanencia y recuperación se implementan por año/nivel/grado desde la norma aplicable; nunca como una fórmula genérica.
- La conversión numérica y el orden de mérito del anexo SIAGIE son reportes específicos, **no** la regla de calificación cotidiana.

### Datos curriculares semilla

Catálogos importados de los programas curriculares oficiales, con versión y alcance; no escritos libremente por cada usuario.

- Primaria: Comunicación, Matemática, Personal Social, Ciencia y Tecnología, Inglés como lengua extranjera, Arte y Cultura, Educación Física y Educación Religiosa.
- Secundaria: Comunicación, Matemática, Ciencias Sociales, Ciencia y Tecnología, Desarrollo Personal, Ciudadanía y Cívica, Educación para el Trabajo, Inglés como lengua extranjera, Arte y Cultura, Educación Física y Educación Religiosa.
- Competencias transversales: se desenvuelve en entornos virtuales generados por las TIC y gestiona su aprendizaje de manera autónoma.
- Relación obligatoria: área/competencia → capacidades → estándares por ciclo → desempeños por grado. Las adaptaciones del PCI se marcan como institucionales.

---

## 02. Arquitectura funcional

### Cadena principal

```text
Año + estructura + PCI
        ↓
Admisión → expediente del estudiante/familia
        ↓
Matrícula anual + asignación de aula
        ↓
Asignación docente → horario publicado → sesión de clase
        ↓                              ↓
   Asistencia                    Evidencias de aprendizaje
                                       ↓
                         Nivel por competencia + conclusión
                                       ↓
                         Publicación/cierre → informe/SIAGIE

Tesorería y comunicación se conectan por eventos, sin gobernar notas ni asistencia.
```

### Procesos y estados mínimos

| Proceso | Resultado y estados | Reglas esenciales |
|---|---|---|
| Año/estructura | Año `borrador/activo/cerrado`; malla, aulas y calendario por año | Fechas coherentes, periodos contenidos, cierre de solo lectura salvo reapertura autorizada. |
| Admisión | Solicitud `borrador/registrada/en_revision/observada/aprobada/rechazada/matriculada` | Vacante y requisitos según reglamento comunicado; DNI no prueba identidad; duplicidad se controla también al confirmar. |
| Personas/familias | Ficha única y vínculos con vigencia | Apoderado↔estudiante N:M; parentesco, responsable, emergencia y permisos; pago no crea parentesco. |
| Matrícula | Matrícula `activa/retirada/concluida`; movimientos inmutables | Una activa por estudiante/año; traslado/retiro/reingreso son movimientos, no edición de historial; vacantes bajo bloqueo. |
| Asignación/horario | Horario `borrador/publicado/reemplazado` | Asignación con año y vigencia; tutoría separada; sin cruces de docente/aula/grupo; publicar no reescribe versiones. |
| Sesión | `programada/dictada/cancelada` | Nace de horario+fecha+bloque; permite varias del mismo curso al día; asistencia comparte la ocurrencia. |
| Asistencia | Planilla `borrador/cerrada`; reapertura auditada | Roster por matrícula vigente; presencia `presente/ausente/tardanza`; justificación es entidad aparte, no un cuarto estado de presencia. |
| Evaluación | Registro y publicación `borrador/publicada/cerrada` | Estudiante, grupo, área y competencia coherentes; nivel AD/A/B/C, conclusión y evidencias; portales solo ven publicado. |
| Aula virtual | Tarea `borrador/publicada/cerrada`; entrega y revisión | Archivos privados, audiencia elegible, versiones e idempotencia; puede alimentar una evidencia, nunca crear notas ajenas. |
| Tesorería | Obligación `pendiente/parcial/pagada/anulada` derivada; pago registrado/anulado | Cobro+pago+aplicaciones+comprobante+correlativo en una transacción; deuda no modifica evaluación ni asistencia. |
| Comunicación | Comunicado `borrador/programado/publicado/archivado` | Audiencia explícita; avisos nacen de eventos confirmados; bandeja propia separada de administración. |

### Actores y puestos de trabajo

- **Dirección:** años, cierres, resultados y autorizaciones excepcionales.
- **Secretario(a):** solicitudes, personas, vínculos, matrícula, documentos,
  estado de cuenta y cobros.
- **Docente:** sus sesiones, asistencia, evidencias, evaluación y tareas asignadas.
- **Tutor:** aula tutelada y seguimiento; es una asignación, no necesariamente otro rol.
- **Psicólogo(a):** bienestar y seguimiento estudiantil, con acceso restringido.
- **Estudiante:** su horario, asistencia, tareas y resultados publicados.
- **Apoderado:** lo anterior únicamente para dependientes vinculados y autorizados.
- **Administrador(a):** operación administrativa de la institución; no recibe
  automáticamente privilegio pedagógico.

El usuario confirmó que Secretaría atiende los cobros y Psicología el bienestar;
no hay un cargo separado de soporte informático. No se crean roles regionales
o extranjeros por analogía.

---

## 03. Arquitectura del sistema

```text
React: portal/puesto por rol → proceso/ficha/planilla → componentes UI
                              ↓ axios + Bearer
Laravel HTTP: validación de entrada + capacidad + alcance + idempotencia
                              ↓
Aplicación: comandos transaccionales y consultas contextuales
                              ↓
Dominio: invariantes, estados, evaluación EBR y eventos
                              ↓
Eloquent/MySQL · archivos privados · auditoría · colas solo si hacen falta
```

### Decisiones

- Conservar el monolito y el contrato `{success,message,data}`; todas las rutas actuales son POST.
- CRUD únicamente para catálogos simples. Los procesos usan comandos conceptuales como `confirmarMatricula`, `publicarHorario`, `cerrarAsistencia`, `publicarCompetencias` y `registrarCobro`; sus endpoints requieren specs propias.
- Cada comando declara actor, alcance, precondiciones, entrada, invariantes, transacción, respuesta, eventos, auditoría e idempotencia.
- Los listados y selectores comparten el alcance del comando; búsqueda remota, paginación limitada y valor actual recuperable.
- El contexto año/periodo/aula/dependiente se valida en servidor; React conserva navegación, nunca autoridad.
- Los cálculos de saldos, vacantes, carga y resultados oficiales residen en backend.
- Eventos posteriores como correo/push no revierten la operación escolar ya confirmada.

### Organización lógica de módulos

`Identidad` · `Contexto académico` · `Admisión` · `Personas` · `Matrícula` · `Planificación` · `Asistencia` · `Evaluación` · `Aula virtual` · `Tesorería` · `Comunicación` · `Reportes` · `Administración`.

No exige mover archivos de inmediato: las nuevas implementaciones se agrupan así y el legado se absorbe por proceso.

---

## 04. Arquitectura de datos

### Modelo conceptual mínimo

| Contexto | Entidades y datos esenciales |
|---|---|
| Institución | `Institucion(codigo_modular, identidad legal, contactos)`, configuración y reglamento versionado. Sede solo si Cramer la usa realmente. |
| Normativa | `FuenteNormativa`, `VersionNormativa`, `ReglaInstitucional(anio, ambito, contenido, vigencia)`. |
| Identidad | `Persona(documento, nombres, apellidos)`, `Usuario`, `Rol`, `UsuarioRol`, `Sesion(rol_activo)`, perfiles `Estudiante`, `Docente`, `Apoderado`. |
| Familia | `EstudianteApoderado(parentesco, responsable, emergencia, permisos, vigencia, estado)`. |
| Académico | `AnioLectivo`, `Periodo`, `Calendario`, `Nivel`, `Grado`, `Seccion`, `Aula(anio, capacidad)`, `AreaCurricular`, `Competencia`, `Capacidad`, `EstandarCiclo`, `DesempenioGrado`, `MallaAnual(origen_CNEB/PCI)`. |
| Matrícula | `MatriculaAnual(estudiante, anio, estado, aula_actual)`, `MatriculaMovimiento(tipo, origen, destino, fecha, motivo, actor)`, `DocumentoExpediente`. `codigo_estudiante` y referencias SIAGIE cuando existan. |
| Planificación | `GrupoCurso` solo si una aula se divide; `AsignacionDocente(anio, grupo/aula, area, docente, vigencia)`, `Disponibilidad`, `BloqueHorario(nivel/jornada)`, `HorarioVersion`, `HorarioCelda`. |
| Operación | `SesionClase(asignacion, fecha, bloque, estado)`, `AsistenciaPlanilla`, `AsistenciaRegistro(estudiante, presencia, hora/minutos)`, `Justificacion(estado, sustento, actor)`. |
| Evaluación | `Experiencia/Unidad`, `Evidencia`, `CriterioEvaluacion`, `Instrumento`, `ResultadoEvidencia`, `NivelCompetenciaPeriodo(estudiante, competencia, periodo, nivel, conclusion)`, `PublicacionEvaluacion`, `AjusteEvaluacion(valor anterior/nuevo, motivo)`. |
| Aula virtual | `Recurso`, `Tarea`, `Entrega`, `EntregaVersion`, `Revision`, `ArchivoPrivado`. |
| Tesorería | `Concepto`, `TarifaAnual`, `Cronograma`, `Obligacion`, `Pago`, `AplicacionPago`, `Comprobante`, `ComprobanteDetalle`, `Correlativo`, `Reversa`. |
| Transversal | `Comunicado`, `Audiencia`, `Notificacion`, `EventoDominio`, `Auditoria(actor, accion, entidad, contexto, diferencia, motivo, fecha)`. |

### Invariantes de base de datos

- Documento de identidad con unicidad por tipo cuando legalmente corresponda; perfiles y vínculos sin duplicados.
- Una matrícula activa por estudiante/año; asignación actual y movimientos siempre coherentes.
- Aula, grupo, asignación, horario, sesión, asistencia y evaluación pertenecen al mismo año y contexto.
- Unicidad de asistencia por sesión/estudiante y de nivel por periodo/estudiante/competencia.
- Competencia, capacidad, estándar y desempeño pertenecen a la rama curricular correcta.
- Periodo dentro del año; vigencias sin solapes incompatibles; bloques dentro de jornada/nivel.
- Importes con decimal y moneda; aplicaciones no exceden pago ni saldo; correlativo bajo bloqueo.
- Historiales y publicaciones no usan `delete`; catálogos con historial se desactivan.
- Toda concurrencia crítica tiene restricción de base + transacción + bloqueo/versionado + clave de idempotencia.

### Lo que no se duplica

- `Curso` no será otra copia informal de `AreaCurricular`; se define si es área oficial, curso/taller PCI o oferta de enseñanza.
- `GrupoCurso` solo existe para división real; si no existe, se usa el aula completa.
- `SesionClase` y `AsistenciaSesion` no representan dos clases distintas.
- `Calificacion`, `NotasEstudiante` y `AjusteExamen` no serán tres libretas paralelas; se mapean a evidencia/nivel/ajuste antes de migrar.
- Los nombres/documentos no se mantienen como verdades independientes en usuario, estudiante, docente y apoderado.

---

## 05. Seguridad, privacidad y control

```text
Permitir = capacidad(rol) ∧ alcance(actor, registro) ∧ estado(contexto/proceso)
```

| Actor | Alcance máximo habitual |
|---|---|
| Dirección | Institucional, según función y año; excepciones con motivo. |
| Secretario(a) | Personas, admisión, matrícula y cobros; no notas privadas por defecto. |
| Psicólogo(a) | Bienestar y seguimiento dentro del alcance autorizado. |
| Docente/tutor | Asignaciones vigentes o aula tutelada. |
| Estudiante | Propios datos y publicaciones. |
| Apoderado | Dependientes con vínculo vigente y permiso específico. |
| Administrador(a) | Operación administrativa, sin acceso pedagógico implícito. |

Controles obligatorios:

- Ninguna consulta pública devuelve PII por DNI solo. Se requiere verificación de titularidad, minimización, throttling, auditoría y respuesta indistinguible cuando corresponda.
- Datos de salud, discapacidad, lengua/autoidentificación u otros sensibles: finalidad y base legal explícitas, acceso mínimo; jamás criterios automáticos de admisión, precio o calificación.
- Archivos privados con tipo/tamaño validados y autorización en cada descarga. No guardar tokens FCM ni secretos en listados.
- Menús y permisos se separan: capacidad estable, alcance por registro y políticas Laravel; denegación por defecto.
- Cambios de privilegio, vínculos, notas, cierres, pagos y exportaciones sensibles dejan auditoría.
- No registrar contraseñas, tokens ni contenido sensible en logs o PDFs de circulación general.
- CORS con origen exacto por entorno; credenciales solo por Bearer, sin cookies.
- Cuentas incompletas o vínculos inválidos no reciben acceso global de emergencia.

---

## 06. Diseño de interacción y navegación

Solo seis tipos de vista: **puesto de trabajo, lista operativa, ficha, proceso guiado, planilla y configuración**.

Navegación principal máxima por rol:

- Dirección/secretaría: `Inicio · Admisión · Estudiantes · Académico · Evaluación · Comunicación · Administración`; Tesorería aparece según capacidad.
- Docente: `Inicio · Mis clases · Asistencia · Evaluación · Tareas · Comunicados`.
- Estudiante/apoderado: `Inicio · Horario · Asistencia · Tareas · Calificaciones · Comunicados`; apoderado cambia de dependiente en un único selector.

Reglas:

- La ficha conecta estudiante→matrícula→asistencia/evaluación/pagos según permiso.
- Detalles, historiales, aplicaciones y archivos viven dentro de su proceso; no son menús independientes.
- Filtros y contexto se conservan; ningún formulario pide IDs ni texto libre para estados.
- Breadcrumbs de entidad, rutas enlazables, estados vacío/carga/error/incompleto/sin permiso/éxito.
- La UI existente y sus reglas IBM/monocromas se conservan; no se rediseña antes de corregir procesos.

---

## 07. Infraestructura y operación

- React/Vite y Laravel/MySQL actuales; almacenamiento privado para documentos.
- Colas solo para volúmenes/canales que lo necesiten; eventos y reintentos idempotentes.
- Entornos desarrollo/pruebas/producción separados; secretos fuera del repositorio y seed sin credenciales reutilizables.
- Respaldo de base y archivos, restauración ensayada, migraciones con reversa y reconciliación.
- Logs sin secretos, métricas de errores/latencia/colas y auditoría funcional.
- SIAGIE: primero exportación/verificación asistida y registro del estado de sincronización. Integración directa solo si MINEDU documenta un canal autorizado.
- FCM, WhatsApp y facturación son adaptadores desactivables; no forman parte del núcleo académico.

---

## 08. Calidad, aceptación y trazabilidad

### Cobertura mínima

1. Unitarias: estados, vigencias, escalas, conclusiones, vacantes, saldos y agregaciones.
2. Integración: coherencia curricular, transacciones, idempotencia y concurrencia.
3. Feature/API: capacidad, alcance, acceso cruzado, validación y minimización.
4. E2E: admisión→matrícula; horario→sesión→asistencia; evidencia→competencia→publicación; obligación→cobro→reversa.
5. No funcionales: privacidad, accesibilidad, responsive, rendimiento, respaldo y restauración.

### Ejemplo de cadena única

```text
N-003 / RVM 094-2020 + 048-2024
  → RF-EVA-01 Registrar nivel por competencia y periodo
  → RN-EVA-01 Solo competencias evaluadas; AD/A/B/C; cierre anual = último nivel
  → ADR-EVA-01 NivelCompetenciaPeriodo + publicación transaccional
  → DAT-EVA-01 unicidad estudiante+competencia+periodo
  → PRU-EVA-01 API/E2E: no promedio, no grupo ajeno, portal solo publicado
```

Cada módulo replica esta cadena en su spec, sin copiar toda la arquitectura.

### Terminado

Contrato verificado + reglas en backend + alcance probado + transacción/idempotencia + estados UX + pruebas verdes + documentación actualizada. Un botón o una tabla no demuestra un proceso terminado.

---

## 09. Gobierno, inventario y ejecución

### Gobierno documental mínimo

- Un solo EMAE con estado `borrador/en_revision/aprobado/obsoleto` y registro breve de cambios.
- Una spec por proceso solo al iniciarlo: alcance, flujo, reglas, datos, contrato, permisos y pruebas.
- `tasks.md` conserva ejecución y evidencias; no redefine arquitectura.
- Las contradicciones se resuelven en el EMAE antes de implementar. No se crean nuevas constituciones ni documentos paralelos.

### Mapa de carpetas actual → destino

| Actual | Destino y acción |
|---|---|
| `src/app`, `components`, `lib`, `stores` | Conservar shell, UI, HTTP y sesión; añadir contexto autorizado. |
| `features/crud` y `*/config.ts` | Conservar solo para catálogos; absorber procesos en sus módulos. |
| `auth`, `profile`, `usuarios`, `roles`, `permisos`, `sesiones` | Identidad/administración; separar persona, cuenta, perfiles y capacidades. |
| `preinscripcion`, `preinscripcion-publica` | Admisión; compartir núcleo del wizard y proteger consultas públicas. |
| `estudiante`, `apoderado` | Personas/familias; una ficha canónica y vínculos. |
| `matricula`, `historial-matricula`, `tipo-movimiento-matricula`, `egreso` | Matrícula anual; historial/tipos dejan de ser destinos independientes. |
| `anio-lectivo`, `institucion`, `nivel`, `grado`, `seccion`, `curso`, `bloque-horario`, `dia-semana` | Contexto/estructura y malla anual. `datos-institucion` sale conceptualmente de tesorería. |
| `docente`, `aula`, `grupo`, `horario`, `horario-detalle`, cargas/disponibilidades backend | Planificación; asignación, versión y publicación, no CRUD de celdas. |
| `sesion-academica`, `asistencia-sesion`, `asistencia-detalle` | Sesión común y planilla de asistencia. |
| `competencia`, `capacidad`, `desempeno`, `programacion-competencia`, `elemento-evaluacion`, `instrumento-evaluacion`, `calificacion` | Currículo, evidencias y niveles por competencia; revisar duplicidad con `notas_estudiante`. |
| `recurso`, `tipo-recurso`, `tarea`, `entrega-tarea`, `archivo-entrega`, `lectura`, `sesion-virtual`, `examen`, `ajuste-examen` | Aula virtual diferida; exámenes/ajustes no son libreta paralela. |
| `concepto-pago`, `tarifa`, `obligacion-pago`, `pago`, `aplicacion-pago`, `comprobante-pago`, `detalle-comprobante`, `correlativo`, `cliente` | Tesorería transaccional; detalles y aplicaciones dejan de ser pantallas principales. |
| `notificaciones`; `comunicados` en schema backend | Comunicación; avisos propios, audiencias y eventos reales. |
| `DashboardPage`, `PlaceholderPage` | Sustituir por puestos de trabajo; retirar fallback cuando el manifiesto de rutas sea completo. |
| Backend `Http/Controllers`, `Services`, `Models` | Conservar monolito; agrupar nuevos comandos por módulo y endurecer servicios actuales por proceso. |
| 83 migraciones y catálogos actuales | Línea base, no verdad objetivo: mapear, reconciliar y migrar sin borrar historia. |

### Brechas actuales que bloquean adopción

- Privacidad pública por DNI, alcance por registro y separación de capacidades.
- Contratos rotos de usuarios; ausencia de API para docentes/tipos de recurso y calendario; permisos de horarios incompletos.
- Operaciones compuestas desde React, CRUD editable de historia/finanzas y pruebas académicas insuficientes.
- Currículo genérico sin versión CNEB/PCI y evaluación todavía orientada a tablas, no al ciclo oficial de competencias.

### Orden de implementación

| Fase | Entregable y puerta de salida |
|---|---|
| 0. Contención P0 | PII, CORS, IDOR, contratos y pruebas base. Sin riesgos críticos abiertos. |
| 1. Fundamentos | Persona/cuenta/roles, año/contexto, permisos por alcance, catálogos CNEB versionados y datos seed. |
| 2. Admisión→matrícula | Ficha familiar, matrícula anual, movimientos, vacantes e historial transaccional. |
| 3. Planificación→asistencia | Asignación vigente, horario publicado, sesión común y planilla cerrable. |
| 4. Evaluación EBR | Evidencias/criterios, AD/A/B/C, conclusiones, publicación, cierre, informe y salida SIAGIE. |
| 5. Operación privada | Tesorería transaccional, comunicación y portales completos por alcance. |
| 6. Diferidos | Aula virtual ampliada, exámenes, integraciones, orden de mérito y optimización. |

Tesorería existente no se usa en producción antes de cerrar sus invariantes P0 aunque su fase funcional sea posterior.

### Decisiones institucionales necesarias antes de specs afectadas

1. Datos reales de Cramer: código modular, DRE/UGEL, dirección, turnos y reglamento interno vigente.
2. Organigrama y quién aprueba matrículas, reaperturas, notas, descuentos y anulaciones.
3. Asistencia operativa requerida: por sesión/curso, registro diario de tutoría o ambos; no construir ambos por precaución.
4. PCI y malla anual de Cramer, incluidas áreas/talleres propios y adaptaciones.
5. Reglamento financiero: cronograma, becas/descuentos, excedentes, comprobantes y proveedor de facturación.
6. Canal real de trabajo con SIAGIE y responsables de registro/verificación.

Mientras estas respuestas no existan, se conserva el modelo configurable y se marcan las reglas como pendientes; **no se inventan datos institucionales**.

---

## 10. Propuestas concretas de corrección e implementación

Esta sección convierte la arquitectura en trabajo observable. **Las tablas se absorben o retiran solo después de mapear y migrar sus datos; no se ordena borrar nada.**

### 10.1 Qué corregir y qué construir por módulo

| Módulo | Situación actual que se corrige | Propuesta implementable | Prioridad |
|---|---|---|---|
| Identidad | Alta de usuarios con contratos incompatibles; datos personales repetidos; rol y menú tratados como seguridad suficiente | Persona canónica, cuenta y perfiles; rol activo; capacidades+alcance; reparar alta/edición y perfil propio | P0 |
| Admisión | Consulta pública de PII por DNI; wizard público/interno divergente; aceptación compuesta | Verificación sin exposición por DNI, núcleo compartido del FUM y aceptación transaccional que genera expediente/cuenta según regla | P0/P1 |
| Año/estructura | Calendario sin endpoints; malla como CRUD sueltos | Año+periodos+calendario+malla CNEB/PCI en una configuración anual publicable | P0/P1 |
| Matrícula | Matrícula, historial y tipo de movimiento como tablas editables; traslado en varias llamadas | Matrícula anual, movimiento append-only, vacantes bloqueadas y comandos confirmar/trasladar/retirar/reingresar | P1 |
| Planificación | Docentes sin API; horarios dependen de permisos ausentes y celdas manipulables | Docente/persona, asignación vigente, disponibilidad, versiones y publicación con detección de cruces | P0/P1 |
| Asistencia | Sesión y detalle como CRUD; estados de texto; posible acceso global | Sesión común, roster automático, planilla masiva, justificación separada, cierre y reapertura auditada | P1 |
| Evaluación | Competencias/capacidades/desempeños/calificaciones como mantenimiento independiente; promedios no normativos | Catálogo CNEB versionado, evidencias/criterios, nivel por competencia, conclusiones, publicación/cierre e informe | P1 |
| Tesorería | Nueve destinos para ejecutar un cobro; cliente duplica apoderado; saldos y comprobantes editables | Estado de cuenta y cobro transaccional; detalles internos; aranceles/cronograma y reversa | P0/P1 |
| Aula virtual | Recurso, lectura, sesión virtual, examen, entrega, archivo y nota como silos | Materiales y tareas dentro de Mis clases; entrega/revisión; archivos privados; exámenes diferidos | P2 |
| Comunicación | Pruebas de push/WhatsApp y administración mezclada con avisos propios | Comunicados por audiencia y avisos de eventos reales; preferencias y bandeja propia | P2 |
| Reportes | Dashboard vacío y ausencia de salidas oficiales | Puestos por rol, nómina/FUM, informe de progreso, asistencia y conciliación SIAGIE asistida | P1/P2 |
| Calidad | Pruebas centradas en autenticación y suite no ejecutable en el entorno actual | Reparar entorno y fixtures; pruebas de procesos, acceso cruzado, transacciones y concurrencia | P0 |

### 10.2 Tesorería: propuesta funcional completa

#### Problema actual verificado

- `clientes.id` es también `apoderados.id` y vuelve a guardar documento/nombre/dirección: duplica identidad y excluye otros pagadores sin necesidad.
- `conceptos_pago.frecuencia`, `tarifas`, `obligaciones_pago.periodo/mes/anio` pueden producir cronogramas inconsistentes si se editan por separado.
- `pagos.estudiante_id` obliga a un estudiante por pago; un cobro consolidado de hermanos requeriría una decisión explícita.
- `monto_pagado`, `saldo` y `estado` son editables aunque deben derivarse de aplicaciones vigentes.
- Aplicaciones, detalles, comprobantes y correlativos aparecen como operaciones independientes, permitiendo documentos incompletos.
- No existe un proceso real de caja/arqueo; no debe simularse con más CRUDs.

#### Navegación propuesta para tesorería

```text
Inicio de caja
Cobrar
Estado de cuenta
Obligaciones
Aranceles y cronograma
Caja y reportes          [solo si Cramer opera caja]
Configuración            [series y medios, permiso restringido]
```

Desaparecen de la navegación: **Clientes, Aplicaciones de pago, Detalles de comprobante y Correlativos**. Conceptos y tarifas se administran juntos; pagos y comprobantes se consultan desde el estado de cuenta o el historial de caja.

#### Destino de las tablas actuales

| Actual | Decisión objetivo |
|---|---|
| `clientes` | Retirar tras migración. Sustituir por referencia a persona/pagador y una **instantánea del pagador** en el comprobante. No copiar automáticamente al apoderado. |
| `conceptos_pago` | Conservar como catálogo interno. La periodicidad operativa pertenece al cronograma. |
| `tarifas` | Conservar como precio por año/ámbito/vigencia; no editar una tarifa ya aplicada sin nueva vigencia. |
| `obligaciones_pago` | Conservar. Guardar importe original, ajustes y vencimiento; saldo/estado se derivan, nunca se escriben en un formulario. |
| `pagos` | Conservar como cabecera de operación con pagador, fecha, medio, moneda, total e idempotencia. Cobro de hermanos queda como decisión Cramer. |
| `aplicaciones_pago` | **Es necesaria:** distribuye un pago entre obligaciones y permite pagos parciales. Solo lectura interna. |
| `comprobantes_pago` | Conservar como instantánea inmutable de emisión; distinguir comprobante interno de documento fiscal externo. |
| `detalles_comprobante` | Conservar solo si el documento necesita líneas; se generan desde aplicaciones/ajustes. No se capturan manualmente. |
| `correlativos` | Conservar como mecanismo interno con serie única y bloqueo; no es una bandeja de trabajo. |
| `datos_institucion` | Sale de tesorería: configuración general de la institución. |

Agregar únicamente `CronogramaCobro`, `AjusteObligacion`, `ReversaPago` y, si se confirma operación de efectivo, `CajaTurno`/`MovimientoCaja`. No crear tablas de gastos/proveedores fuera del alcance escolar aprobado.

#### Flujo de cobro obligatorio

1. Buscar estudiante/responsable con datos mínimos.
2. Abrir estado de cuenta: obligaciones, vencimiento, original, ajustes, pagado y saldo.
3. Seleccionar obligaciones y distribuir importes; mostrar total, saldo posterior y excedente si estuviera permitido.
4. Confirmar con clave de idempotencia.
5. En una sola transacción: bloquear obligaciones y serie, validar titular/moneda/saldos, crear pago+aplicaciones, derivar estados, emitir comprobante+detalles y auditar.
6. Mostrar comprobante y cuenta actualizada. Un aviso fallido no revierte el cobro.
7. Una corrección crea reversa/anulación con motivo; jamás edita o borra el pago original.

**Aceptación:** reintento no duplica; dos cobros concurrentes no sobrepagan; aplicaciones≤pago y≤saldo; total documento=operación; rol sin caja no cobra; tesorería no consulta notas/entregas.

### 10.3 Aula virtual: propuesta funcional completa

#### Simplificación de datos actuales

| Actual | Decisión objetivo |
|---|---|
| `tipos_recurso` | Tabla vacía de atributos propios: retirar tras migración; tipo controlado del recurso (`enlace/archivo/contenido`). |
| `recursos` | Conservar como **Material** con título, tipo, contenido/enlace/archivo, audiencia y publicación. Autor deriva de la sesión. |
| `lecturas` | Absorber en Material tipo contenido/lectura. Solo se separa si Cramer exige seguimiento de lectura con reglas propias. |
| `sesiones_virtuales` | Absorber en `SesionClase`: modalidad, plataforma, enlace y horario. No crear otra sesión para la misma clase. |
| `tareas` | Conservar como actividad de grupo/sesión con instrucciones, límite, audiencia y evidencia opcional. |
| `entregas_tarea` | Conservar como cabecera única tarea/estudiante; separar versiones y revisión. |
| `archivos_entrega` | Migrar a almacenamiento privado común y versiones de entrega; conserva metadatos, no rutas escritas por usuarios. |
| `notas_estudiante` | Retirar como libreta paralela tras reconciliación. Revisión de tarea y nivel de competencia son datos distintos. |
| `examenes` | Ocultar/diferir: actualmente no hay preguntas, intentos y respuestas suficientes para un examen real. |
| `ajustes_examen` | No confundir con cambio de nota: reclasificar como **ajuste razonable/accesibilidad** (tiempo/intentos) cuando exista examen; rectificación de nota es otro proceso. |

#### Navegación propuesta

No existe un menú docente con ocho mantenimientos. Se integra así:

```text
Mis clases → grupo/curso → Materiales
                         → Tareas
                         → Sesión concreta → material/tarea/evaluación

Tareas → Mis tareas creadas | Entregas pendientes de revisión
Estudiante → Materiales | Tareas pendientes | Entregas y retroalimentación
```

#### Flujos mínimos

- **Material:** docente lo crea desde grupo/sesión → adjunta enlace/archivo/contenido → define audiencia → publica → estudiante autorizado lo consulta/descarga.
- **Tarea:** borrador → audiencia/fecha/evidencia opcional → publicación → aviso → entrega con versión → revisión/retroalimentación → resultado visible según publicación.
- **Archivo:** validación de tipo/tamaño → almacenamiento privado → autorización en cada descarga → historial de versiones.
- **Evaluación:** una tarea puede aportar evidencia; no genera automáticamente el nivel oficial de una competencia.

**Aceptación:** estudiante A no abre tarea/archivo de B; docente solo publica en grupos asignados; entrega/revisión conserva versiones; reintento no duplica; no existen Notas de aula virtual separadas de Evaluación EBR.

### 10.4 Rol docente: qué ve y qué hace

Hoy el seed da al docente lectura institucional amplia y CRUD sobre toda Evaluación/Aula Virtual. Eso no constituye un portal docente y es inseguro sin alcance. La propuesta reemplaza esa matriz por capacidades sobre **asignaciones vigentes propias**.

#### Menú completo propuesto

| Entrada | Contenido | Acciones permitidas |
|---|---|---|
| **Inicio / Hoy** | Año y periodo activos; sesiones del día; asistencia pendiente; evaluaciones por cerrar; entregas por revisar; comunicados propios | Abrir la tarea pendiente directamente. Sin contadores institucionales. |
| **Mis clases** | Solo grupos/cursos/aulas asignados; horario propio; sesiones; estudiantes del roster | Abrir clase/sesión, preparar material, consultar roster autorizado. |
| **Asistencia** | Sesiones propias recientes y pendientes; historial del mismo alcance | Guardar planilla, registrar tardanza/ausencia, solicitar justificación/cierre según capacidad. |
| **Evaluación** | Grupos y periodos asignados; evidencias; planilla por competencia; conclusiones y estado de publicación | Crear evidencia, registrar niveles, guardar borrador y publicar si tiene capacidad. |
| **Tareas** | Tareas propias y entregas de sus grupos | Crear/publicar tarea, revisar, retroalimentar y devolver según regla. |
| **Comunicados** | Recibidos y, con capacidad, dirigidos a sus grupos | Confirmar lectura; publicar solo a audiencias autorizadas. |

Si es tutor, se agrega **Mi aula** con asistencia/seguimiento del aula tutelada. No se crea otro rol por ser tutor.

#### Lo que no debe ver

- Usuarios, roles, permisos, dispositivos, notificaciones ajenas ni administración global.
- Años, niveles, grados, secciones, cursos, bloques y cargos como mantenimiento.
- Estudiantes/docentes/grupos globales, horarios de otros docentes o detalle de horarios editable.
- Competencias/capacidades/desempeños oficiales como CRUD; los consume desde la malla.
- Tesorería, deudas, comprobantes o pagos familiares.
- Notas borrador de otros docentes, entregas ajenas o archivos fuera de sus grupos.

Ocultar estas opciones no basta: API y consultas deben devolver solamente el mismo alcance.

#### Recorridos diarios

```text
Inicio → sesión → asistencia → material/tarea → cierre
Inicio → evaluación pendiente → evidencias → niveles/conclusiones → publicar
Inicio → entregas pendientes → revisar → retroalimentar → aviso
```

#### Capacidades mínimas

`clase.consultar_asignada` · `sesion.gestionar_asignada` · `asistencia.registrar_asignada` · `asistencia.cerrar_asignada` · `evaluacion.registrar_asignada` · `evaluacion.publicar_asignada` · `material.publicar_asignado` · `tarea.gestionar_asignada` · `entrega.revisar_asignada` · `comunicado.publicar_grupo`.

Reaperturas, cambios publicados y acceso histórico son capacidades adicionales con motivo y auditoría.

### 10.5 Paquetes de implementación, sin mezclar dominios

1. **P0 Contratos y contención:** PII pública, usuarios, calendario, docentes, permisos de horario, IDOR, CORS, paginación y entorno de pruebas.
2. **Portal docente vertical:** una asignación real → una sesión → roster → asistencia cerrada → prueba de que otro docente no accede.
3. **Evaluación vertical:** una malla CNEB → una evidencia → niveles por competencia → conclusiones → publicación → informe; sin promedio paralelo.
4. **Tesorería vertical:** una tarifa → obligación → estado de cuenta → cobro parcial → comprobante → reversa y concurrencia.
5. **Aula virtual vertical:** material privado → tarea → entrega versionada → revisión → evidencia opcional; exámenes permanecen fuera.
6. **Limpieza posterior:** ocultar rutas absorbidas, migrar datos, retirar tablas/código solo con reconciliación y pruebas.

Cada paquete necesita spec propia con contratos exactos antes de programar. Esta propuesta no declara implementado ninguno.

---

## Registro de cambios

- **1.1 · 2026-12-14 · Borrador:** propuestas concretas por módulo, rediseño funcional de tesorería y aula virtual, destino de tablas actuales y portal completo del rol docente. Sin cambios de código.
- **1.0 · 2026-12-14 · Borrador:** centralización de arquitectura existente, inventario actual, fuentes oficiales localizadas para 2026 y corrección del modelo de evaluación por competencias. Sin cambios de código.
