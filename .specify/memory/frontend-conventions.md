# Convenciones de trabajo frontend

> Memoria operativa. Aplica a toda implementación de CRAMERFRONT. Complementa la constitución; no la sustituye.

> Para procesos EBR, consultar también la [investigación aportada](./investigacion-ebr-peru.md).
> Es una referencia transcrita, no normativa verificada: prevalecen las fuentes
> oficiales vigentes y el EMAE del proyecto.

## 1. Breadcrumbs obligatorios [IMPORTANTE]

Toda vista interna debe tener breadcrumbs y un único contexto de navegación comprensible.

- Se construyen en un solo lugar (`useBreadcrumbs`) y se renderizan con el componente reutilizable `Breadcrumbs` mediante `props`.
- La fuente de verdad es la **jerarquía real del sistema**, no los segmentos crudos de la URL ni el nombre de la tabla.
- Orden: `Inicio` → ancestros → contexto actual.
- El **último ítem representa la vista actual y no es un enlace**. Los ítems intermedios sí son navegables.
- No duplicar etiquetas consecutivas (`Institución / Institución`) ni agregar niveles que no tienen vista propia.
- No mostrar IDs ni slugs técnicos: usar nombres legibles de nivel, grado, curso, estudiante, etc.
- Las rutas de detalle y los procesos usan breadcrumbs de entidad (`Estudiante / Matrícula 2026`), no solo el árbol del menú.
- Los parámetros de contexto (`nivel`, `grado`, `periodo`, `tab`, …) alimentan el breadcrumb y los enlaces de retorno.
- Cada ítem intermedio debe llevar a una vista real y distinta. Si al hacer clic no cambia nada, el ítem está mal definido.

## 2. Trabajo estructurado [IMPORTANTE]

Antes de programar, dejar explícito y mínimo:

1. **Objetivo** de la tarea y usuario que la ejecuta.
2. **Contexto** que se hereda (año, periodo, grupo, dependiente, rol activo).
3. **Datos** reales y relaciones verificadas, sin inventar campos ni endpoints.
4. **Reglas e invariantes** de negocio.
5. **Estados**: vacío, carga, error, incompleto, sin permiso, éxito.
6. **Acciones** y permisos por acción y alcance.
7. **Archivos** que se tocarán y contrato afectado.
8. **Criterio de aceptación** verificable.

Reglas:

- Una tarea o slice por vez; no mezclar dominios.
- SDD: `spec → plan → tasks → implement → verify`.
- Las specs de pantalla/UX siguen `.specify/memory/ux-spec-protocol.md`.
- Si falta una decisión marcada `[DECISIÓN]`, detenerse y preguntar.
- No tocar backend sin autorización explícita del usuario.
- Verificar con `npx tsc -b`, `npm run lint` y `npm run build`; en backend, con su suite de pruebas cuando se haya autorizado.

## 3. Reutilizar y escribir menos código [IMPORTANTE]

- Usar primero los componentes de `src/components/ui` (`Button`, `Input`, `Select`, `Checkbox`, `Badge`, `Modal`, `DataTable`, `Pagination`, `PageHeader`, `Breadcrumbs`, `EmptyState`, `Spinner`).
- **Uniformidad visual obligatoria:** cualquier elemento repetido en varias vistas (pestañas, submenús, breadcrumbs, controles, estados o acciones) se implementa una sola vez en su componente reutilizable. El cambio se aplica automáticamente a todas las vistas; no se permite editar cada pantalla por separado.
- Antes de modificar una vista, identificar si el patrón ya existe en `src/components/ui` o en otro componente compartido. Si existe, cambiar la fuente común; si no existe y el patrón se repite, extraerlo a un componente reutilizable.
- **Densidad de intranet obligatoria:** no desperdiciar altura con filas independientes para filtros. Los filtros, la búsqueda y las acciones secundarias deben compartir la fila del encabezado junto al botón principal; solo se crea una fila adicional cuando el contenido no pueda compactarse sin perder legibilidad.
- **Cabeceras compactas obligatorias:** los títulos de módulo usan `20px` como tamaño base, nunca `28px` o mayores. La fila de título, búsqueda, filtros y acciones tiene altura visual de `32px`; el margen inferior entre encabezado y contenido es `16px`. El contenido comienza cerca de la barra superior sin bloques de aire decorativo.
- Los submenús de navegación se muestran en el centro del header, reutilizando `TabNavigation`; no generan una fila independiente dentro de la página. En pantallas pequeñas pueden desplazarse horizontalmente dentro del header.
- Cuando los submenús excedan el espacio central, se muestra la pestaña activa junto a una acción “Más”; el resto aparece en un menú desplegable centrado, sin scroll horizontal ni opciones cortadas. El menú debe quedar dentro del área central y nunca invadir notificaciones o perfil.
- Los filtros de listados se mantienen en `CrudPage` como fuente común. Toda configuración nueva de filtros debe aparecer junto al botón principal, nunca en una fila separada.
- **Separadores visuales:** usar líneas horizontales solo cuando aporten jerarquía o pertenezcan a tablas; evitar líneas verticales y separadores redundantes. No agregar bordes horizontales a encabezados, modales, menús, paginación o acciones cuando el espacio y la jerarquía ya separan los elementos.
- **Sistema híbrido sutil obligatorio:** los controles de formulario (inputs, selects y búsquedas) usan superficie tonal `#F4F4F5` o `#F4F4F4`, sin borde rectangular duro, con radio suave de `8px`; al recibir foco usan borde limpio y visible.
- Los elementos hermanos de una barra de herramientas deben compartir altura de `32px` y el mismo eje visual. No mezclar controles rectos con botones pill; usar radio suave consistente entre inputs, selects y acciones principales.
- Cards, tablas y menús desplegables pueden usar bordes rectos o muy suaves (`0px`–`4px`) con aire interno, fondos diferenciados y sombras difusas solo cuando aporten jerarquía. Evitar cajas blancas con borde gris duro en los cuatro lados.
- **Tablas modernas:** usar contenedor con radio suave (`8px`), cabecera tonal, filas compactas y separadores horizontales muy tenues. No usar líneas verticales, bordes negros ni esquinas rectas; el hover debe ser la principal señal de interacción.
- **Tipografía de tablas:** usar IBM Plex Sans con escala **12/16 para cabecera y datos** (cuerpo de tabla completo a 12px, pensado en que las columnas de nombre absorberán apellidos). Cabeceras en peso 600 `gray-600`; datos en 400 `gray-700`; columna principal en 500 `gray-900`; sin mayúsculas ni tracking expandido. Jerarquía por peso y color, nunca por tamaño fuera de escala.
- **Ritmo y composición:** el espaciado estructural, la escala de tipo y los tips de composición (ritmo, respiración, jerarquía, flujo, asimetría) son **obligatorios** según `.specify/memory/design-rhythm.md`.
- Las tablas de listado usan paginación de `12` registros por página. Las excepciones solo se permiten para procesos que requieran cargar un catálogo completo de forma explícita; nunca para tablas operativas normales.
- Los iconos dentro de cards deben ser planos y funcionales: usar una sola biblioteca consistente (Phosphor, estilo `regular`), tamaño de `20px`, sin contenedor con fondo, radio o sombra. El color debe derivar del texto; nunca crear “botones dentro de botones”.
- Reservar `rounded-full` para badges, estados, chips y buscadores destacados; no usarlo de forma aislada junto a controles cuadrados o rectos.
- Si falta un control, crearlo genérico en `components/ui`, no duplicarlo dentro de una feature.
- No copiar y pegar formularios, tablas, tabs, filtros ni lógica de estados.
- Una sola fuente de verdad por concepto: derivar en vez de duplicar estado; reutilizar tipos, presets, utilidades y catálogos.
- Configuración para catálogos simples; página propia solo cuando exista un proceso real.
- Lógica de negocio fuera de los componentes atómicos.
- Abstraer solo cuando haya repetición real; evitar wrappers que únicamente pasan props.
- Reducir código eliminando duplicación y texto redundante, no ocultando lógica.
- Cada palabra visible debe cumplir una función: títulos solos cuando el subtítulo no aporta.
- **Textos de UI: al grano, sin relleno** [CLAVE]. Prohibido:
  - Frases explicativas obvias o redundantes tipo "Revisa el voucher, acepta… o rechaza…" (los botones ya lo dicen) o subtítulos que repiten el título.
  - Tono condescendiente o de manual hacia el usuario ("guardar en lugar seguro", "entregue en lugar seguro", "para que no se le olvide").
  - Emojis ni símbolos Unicode como iconos (🔑, ⇄, 🕐…): usar solo la iconografía del sistema (Phosphor a través de los componentes/`menuIcon`).
  - Textos de relleno generados "por si acaso": si no tiene función concreta, se elimina.

## 4. Diseño y mínimo privilegio

- Respetar el diseño monochrome y los tokens del proyecto; la fase de spec no describe colores ni medidas.
- Geometría rectilínea y compacta; sin píldoras, sombras decorativas ni tarjetas anidadas pesadas.
- Una acción primaria por contexto; destructivas separadas.
- Toda decisión de acceso se valida en backend por capacidad y alcance; ocultar un botón no es seguridad.
- No exponer en el sidebar catálogos o herramientas secundarias si pertenecen a un módulo: integrarlos dentro del proceso.

## 5. Checklist antes de entregar

- [ ] ¿Existe breadcrumb y refleja la jerarquía real sin duplicados?
- [ ] ¿El último ítem es la vista actual y los anteriores navegan a lugares distintos?
- [ ] ¿Se heredó contexto en vez de pedirlo otra vez?
- [ ] ¿Se reutilizaron componentes y utilidades existentes?
- [ ] ¿Se eliminó código y texto redundante en vez de agregar capas?
- [ ] ¿Los estados y permisos están contemplados?
- [ ] ¿Las verificaciones del proyecto pasan?
