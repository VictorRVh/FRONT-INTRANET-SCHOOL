# Espacios de trabajo: Intranet y Aula virtual

## 1. Alcance, Modelo Mental y Pareto

- La portada pública muestra únicamente dos cards: Intranet y Aula virtual. Al elegir una, abre el formulario compartido de login asociado al espacio seleccionado.
- Intranet reúne la gestión escolar, Hoy y la planificación curricular/anual. Para Docente muestra Hoy y Planificación.
- Aula virtual reúne el trabajo docente con las secciones y los estudiantes. Para Docente muestra Mis Secciones, Asistencia, Evaluación, Convivencia y Aula virtual; las áreas Tareas, Materiales, Unidades y Reuniones permanecen dentro del selector contextual existente. Para Estudiante conserva únicamente las opciones ya autorizadas.
- La sesión y los menús devueltos por la aplicación son la fuente de permisos. La elección previa al login nunca concede acceso.
- Las funciones frecuentes quedan en el espacio correspondiente; los módulos administrativos de otros roles permanecen en Intranet.
- No se crea una pantalla ni un endpoint de historial académico estudiantil: se muestran solo funcionalidades existentes y autorizadas.

## 2. Maquetación Estructural (Diagrama en bloques ASCII)

```text
Portada inicial
├── Card Intranet ─────┐
└── Card Aula virtual ─┴── Login compartido
                          └── Navegación permitida del rol
```

- Proximidad agrupa la selección y el acceso.
- Región común separa las responsabilidades de cada espacio.
- Similitud mantiene la misma estructura para ambas opciones.
- Conectividad uniforme enlaza selección, autenticación y destino.
- Prägnanz evita presentar módulos de ambos espacios en un único menú.
- Chunking organiza las opciones por espacio y rol.

## 3. Inventario de Bloques, Jerarquía y Decisiones

- **Portada:** solo las cards Intranet y Aula virtual.
- **Login:** identificador, contraseña e ingreso; el espacio ya viene elegido desde la card.
- **Intranet Docente:** Hoy y Planificación curricular/anual, sujetos al permiso de menú correspondiente.
- **Aula virtual Docente:** Mis Secciones, Asistencia, Evaluación, Convivencia y Aula virtual; Tareas, Materiales, Unidades y Reuniones permanecen dentro del selector contextual existente.
- **Aula virtual Estudiante:** conserva su ruta de Aula virtual si está autorizada.
- **Otros roles:** conservan en Intranet sus módulos actuales y permisos administrativos.
- La navegación secundaria permite cambiar entre espacios únicamente cuando el usuario tiene acceso a ambos.
- Las rutas antiguas de los portales se redirigen al espacio correspondiente; la URL destino conserva los parámetros de contexto.
- La acción primaria es ingresar al espacio seleccionado. No se muestran acciones destructivas en este flujo.
- Al seleccionar un espacio no autorizado, se abre el único espacio permitido; sin permisos disponibles se muestra acceso denegado.

## 4. Contrato de Flujo, Estados y Robustez

- **Estado Vacío / Primer Uso:** la portada presenta únicamente las dos cards y no muestra el formulario.
- **Estado de Carga / Transición:** el envío presenta el estado de carga del botón existente y no crea otra sesión.
- **Estado de Entrada / Error:** errores de autenticación conservan el mensaje del API; la selección de espacio no se interpreta como permiso.
- **Estado Incompleto / En Progreso:** al elegir una card se abre el formulario de login del espacio; las credenciales se completan allí.
- **Estado Final / Cierre:** el sistema abre el espacio seleccionado si está autorizado, el único espacio permitido en caso contrario, o deniega el acceso si no existen permisos.
- Los permisos de navegación no sustituyen las autorizaciones del backend.
- Las rutas docentes y estudiantiles existentes conservan sus destinos funcionales y parámetros.

## 5. Checklist de Auditoría Teórica

- Se evita mezclar gestión escolar y enseñanza en un solo sidebar.
- La selección previa al login evita una pantalla intermedia después de autenticar.
- La identidad, el token, la base de datos y los endpoints permanecen compartidos.
- La selección visual no se confunde con autorización.
- No se duplica ni se inventa el historial académico del estudiante.
