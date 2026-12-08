# Backlog ejecutable — Intranet Cramer

> Las tareas son especificaciones de trabajo, no autorización automática para programar o tocar backend.

## Formato

Cada tarea incluye:

- **ID único y prioridad**.
- **Objetivo concreto**.
- **Dependencia**, cuando existe.
- **Criterio de aceptación verificable**.

## Prioridades

- **P0:** seguridad/integridad/bloqueo de producción.
- **P1:** proceso escolar núcleo.
- **P2:** automatización, eficiencia, reportes y operación.
- **P3:** diferido; no adelantar sobre el núcleo.

## Archivos

1. `00-fundamentos.md`: decisiones, inventario, contratos y datos base.
2. `01-identidad-seguridad.md`: cuentas, roles, alcance, sesiones y privacidad.
3. `02-navegacion-ux.md`: shell, portales, rutas, selectores y controles.
4. `03-personas-matricula.md`: estudiantes, familias y matrícula.
5. `04-docentes-horarios.md`: asignaciones, disponibilidad y horarios.
6. `05-asistencia.md`: sesiones, planillas, justificaciones y reportes.
7. `06-evaluacion.md`: currículo, libretas, escalas y cierres.
8. `07-aula-virtual.md`: recursos, archivos, tareas y exámenes.
9. `08-tesoreria.md`: tarifas, obligaciones, cobros, caja y comprobantes.
10. `09-comunicacion-reportes.md`: comunicados, notificaciones y reportes.
11. `10-calidad-operacion.md`: pruebas, accesibilidad, rendimiento y despliegue.

## Protocolo de ejecución

1. Elegir una tarea sin dependencias pendientes.
2. Leer los documentos de arquitectura relacionados.
3. Resolver cualquier **[DECISIÓN]** con el usuario.
4. Redactar spec de la pantalla/proceso con el protocolo UX cuando aplique.
5. Confirmar contratos reales y autorización de backend.
6. Implementar el slice mínimo, sin tareas adicionales.
7. Ejecutar pruebas positivas y negativas.
8. Marcar completado solo con evidencia.

## Regla contra el trabajo genérico

“Crear CRUD”, “hacer pantalla bonita” o “agregar un select” no completan una tarea si el flujo sigue exigiendo IDs, contexto manual, relaciones incompatibles o acceso global.
