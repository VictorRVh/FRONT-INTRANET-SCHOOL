# 07 — Seguridad, privacidad y calidad

> Marco de ingeniería. Referencias ISO orientan controles; no se declara certificación.

## 1. Riesgos que deben cerrarse primero

| ID | Riesgo actual | Control requerido |
|---|---|---|
| SEC-P0-01 | Asignación de roles sin frontera de privilegio | Comparar actor/destino, proteger sistema y auditar |
| SEC-P0-02 | Edición de permisos de roles superiores o propios | Capacidad especial + alcance de roles administrables |
| SEC-P0-03 | Docente sin alcance por registro | Policies y consultas por asignaciones vigentes |
| SEC-P0-04 | Portal sin vínculo apoderado–estudiante | Vínculo obligatorio, denegación por defecto |
| SEC-P0-05 | Notificación global en página de bandeja | Separar autoservicio de administración |
| SEC-P0-06 | Marcar notificación ajena | Validar propietario en servidor |
| SEC-P0-07 | Lookups que requieren listados globales | Consultas auxiliares mínimas y con alcance |
| SEC-P0-08 | Operaciones financieras independientes | Transacción, invariantes y pruebas de concurrencia |
| SEC-P1-09 | Menú visible acoplado a autorización | Capacidades estables independientes de presentación |
| SEC-P1-10 | Archivos como rutas sin control | Almacenamiento privado y descarga autorizada |

## 2. Modelo RBAC + ABAC

### RBAC: capacidad

Define acciones concretas: consultar, crear, editar catálogo, confirmar matrícula, publicar horario, registrar/cerrar/reabrir asistencia, publicar/cerrar evaluación, revisar entrega, cobrar/anular, exportar, administrar privilegios.

### ABAC: alcance y contexto

Evalúa atributos del actor y recurso:

- Usuario ↔ perfil.
- Docente ↔ asignación vigente.
- Estudiante ↔ matrícula.
- Apoderado ↔ dependiente.
- Año/periodo y estado del proceso.
- Rol del actor versus rol administrado.
- Caja, área o nivel cuando se apruebe.

### Regla de decisión

```text
Permitir = autenticado + activo + capacidad + alcance + estado válido
```

Cualquier componente ausente deniega. El cliente nunca decide el alcance enviando libremente un ID de docente, estudiante o apoderado.

## 3. Matriz mínima por rol

| Recurso/acción | Dirección | Secretaría | Docente | Estudiante | Apoderado | Tesorería |
|---|---|---|---|---|---|---|
| Estructura académica | Gestión/autorizada | Consulta necesaria | Consulta asignada | Consulta propia | Consulta dependiente | Consulta mínima |
| Estudiantes | Institucional | Institucional operativo | Solo sus grupos | Propio | Dependientes | Identidad mínima |
| Matrícula | Aprobar/consultar | Gestionar | Consulta de grupo | Propia | Dependientes | Consulta necesaria |
| Horario | Gestionar/publicar | Consulta | Asignado | Propio | Dependientes | No requerido |
| Asistencia | Consulta/aprobación | Excepciones autorizadas | Registrar sus grupos | Propia | Dependientes | No requerida |
| Calificaciones | Consulta/cierre autorizado | No por defecto | Sus grupos | Publicadas propias | Publicadas dependientes | No |
| Tareas/entregas | Supervisión autorizada | No por defecto | Sus grupos | Propias | Lectura autorizada | No |
| Pagos | Gerencia/autorización | No por defecto | No | Propio si se habilita | Dependientes | Gestión financiera |
| Comunicados | Publicación institucional | Según capacidad | Sus grupos | Propios | Dependientes | Según capacidad |
| Usuarios/roles | Separar gestión y privilegios | No | No | Perfil propio | Perfil propio | No por defecto |

La matriz se complementa con campos: una ficha financiera puede mostrar identidad mínima sin notas ni información familiar no necesaria.

## 4. Cobertura obligatoria de autorización

Aplicar la misma política en:

- Listados y vistas.
- Crear, actualizar, eliminar y transiciones.
- Selectores y búsqueda global.
- Dashboards y contadores.
- Reportes y exportaciones.
- Archivos, comprobantes y descargas.
- Notificaciones y confirmaciones de lectura.
- Acciones masivas y procesos en segundo plano.

No basta con filtrar la colección: `view`, `update` y `delete` también verifican el recurso concreto.

## 5. Administración de privilegios

- Separar mantener cuentas de asignar roles y de editar capacidades.
- El actor no administra roles de privilegio superior.
- Roles de sistema y super administrador tienen protección especial.
- Autoescalada y edición del propio rol requieren regla explícita; por defecto prohibida.
- Cambios de permisos se auditan y refrescan sesión/navegación.
- El backend valida invariantes del pivot: crear/editar/eliminar implican ver cuando esa sea la regla, sin depender de la matriz React.

## 6. Notificaciones y datos personales

- `mis notificaciones` deriva el usuario del token y no acepta otro propietario.
- Marcar una notificación valida que pertenece al usuario.
- Administración global requiere capacidad separada y minimización de contenido.
- Los canales push/WhatsApp/correo registran entrega sin incluir secretos en logs.
- Comunicados y avisos respetan dependientes, grupos y estados de publicación.

## 7. Sesiones y cuentas

- Logout revoca la sesión en servidor según política.
- Cambio de contraseña define revocación de otras sesiones.
- Recuperación y cambio obligatorio no exponen credenciales.
- Revisar expiración, inactividad y bloqueo de cuentas.
- No registrar tokens, contraseñas ni datos sensibles.
- Retorno tras login solo a destino autorizado.

## 8. Privacidad de menores y familias

- Minimización de datos por rol y propósito.
- Acceso familiar solo por vínculo vigente.
- Exportaciones y descargas sensibles auditadas.
- Retención, respaldo, eliminación y derechos de titulares requieren política institucional.
- **[DECISIÓN]** Validar obligaciones legales peruanas aplicables y consentimiento con asesoría responsable; este documento no sustituye revisión legal.

## 9. Referencias de calidad

- **ISO/IEC 25010:** idoneidad funcional, fiabilidad, usabilidad, rendimiento, seguridad, mantenibilidad y portabilidad. Convertir cada característica en criterios y pruebas.
- **ISO 9241-11:** eficacia, eficiencia y satisfacción para los roles y contextos reales. Probar tareas, no solo apariencia.
- **ISO/IEC 27001:** gestión de acceso, riesgos, registros, respaldo y mejora continua. Definir responsables y evidencias.
- **WCAG 2.2 AA:** accesibilidad de teclado, foco, etiquetas, contraste, errores y alternativas.

## 10. Pruebas de aceptación de seguridad

1. Docente A no lista ni ve grupos de Docente B.
2. Docente A no crea, modifica ni elimina contenido del grupo de B.
3. Docente A no envía otro `docente_id` para suplantar autoría.
4. Docente A no selecciona estudiantes fuera de sus grupos en lookups.
5. Estudiante A no obtiene datos de B cambiando IDs o filtros.
6. Apoderado sin vínculo no accede aunque conozca el ID del estudiante.
7. Apoderado con dos dependientes solo cambia entre ambos; todos los agregados se actualizan.
8. Secretaría no consulta notas por tener acceso a estudiantes.
9. Tesorería recibe identidad mínima y no accede a notas/entregas.
10. Dashboards no revelan contadores globales a roles con alcance parcial.
11. Exportaciones mantienen exactamente el alcance del listado.
12. Archivos de otra entidad no se descargan cambiando la URL.
13. Notificación ajena no se lista, consulta ni marca.
14. Gestor de usuarios no asigna un rol superior ni modifica super administrador.
15. Gestor de permisos no amplía su propio rol fuera de lo autorizado.
16. Ocultar/mover un menú no cambia una capacidad de negocio.
17. Configuración inválida de permisos se rechaza en backend.
18. Sesión cerrada o cambio de contraseña invalida según política.
19. Un recurso inexistente o no autorizado no filtra datos personales por la respuesta.
20. Reintentos de cobro/matrícula no duplican operaciones.
21. Un docente no edita asistencia cerrada ni notas publicadas sin reapertura.
22. Un estudiante no entrega como otro ni altera la entrega de un compañero.

## 11. Evidencia para producción

- Matriz de capacidades y alcances aprobada.
- Pruebas automáticas positivas y negativas por dominio.
- Revisión de rutas y placeholders.
- Política de auditoría, respaldo, restauración y retención.
- Pruebas de concurrencia en matrícula, horarios, asistencia y cobros.
- Evaluación de accesibilidad y usabilidad de procesos críticos.
- Documentación de incidentes y soporte.
