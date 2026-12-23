# Plan — Espacios de trabajo

## Alcance

Separar frontend en los espacios Intranet y Aula virtual: Intranet contiene Hoy y Planificación curricular/anual; Aula virtual contiene el trabajo con secciones y estudiantes, incluidas asistencia, evaluación, convivencia, tareas y comunicación. La selección de destino ocurre antes del login; permisos derivan de los menús existentes y las rutas prefijadas conservan compatibilidad.

## Restricciones

- No modificar backend, API, base de datos ni autenticación.
- No agregar dependencias ni crear módulos de negocio nuevos.
- Mantener los módulos de Admin/Dirección según los permisos existentes.
- Mantener Hoy y Planificación curricular/anual en Intranet.
- Mantener Mis Secciones, Asistencia, Evaluación, Convivencia y Aula virtual en el espacio de trabajo Aula virtual.
- Conservar el contenido de Aula virtual y su navegación contextual actual.
- No presentar funciones estudiantiles inexistentes como si estuvieran implementadas.

## Implementación

1. Centralizar la clasificación de rutas, permisos, menús y destinos por espacio.
2. Mostrar una portada inicial con solo dos cards; abrir el formulario compartido después de elegir el espacio.
3. Redirigir después del login con guardas de permisos.
4. Montar las rutas prefijadas y mantener redirecciones de rutas antiguas.
5. Filtrar la navegación y agregar el cambio de espacio autorizado en el layout.
6. Normalizar rutas para páginas, breadcrumbs y navegación interna que aún usan destinos anteriores.
7. Ejecutar typecheck, lint y build.
