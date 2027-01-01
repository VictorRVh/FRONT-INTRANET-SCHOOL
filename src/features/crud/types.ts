import type { SelectOption } from '@/components/ui/Select'

export type FieldType = 'text' | 'number' | 'date' | 'datetime' | 'select' | 'textarea' | 'checkbox' | 'repeatable' | 'file' | 'ubigeo'

/** Campo numérico adicional por cada elemento de un repeatable (ej. horas del curso). */
export interface RepeatableNumberField {
  /** Propiedad donde se guarda el número en cada elemento (ej. 'horas_semanales'). */
  name: string
  label: string
  placeholder?: string
  min?: number
  max?: number
  step?: number
  defaultValue?: number
}

export interface FieldConfig {
  name: string
  label: string
  type: FieldType
  required?: boolean
  maxLength?: number
  min?: number
  max?: number
  placeholder?: string
  /** Opciones estáticas para type='select' */
  options?: SelectOption[]
  /** Clave en CrudConfig.selectSources para cargar opciones de otro recurso (FK) */
  source?: string
  /** Valor al crear un registro nuevo */
  defaultValue?: string | number | boolean
  /** Ocultar en el formulario (solo visible en tabla/detalle) */
  hideInForm?: boolean
  /** No se envía al backend; existe solo como control del formulario. */
  virtual?: boolean
  /** Filtra las opciones de un select según el valor de otro campo del formulario. */
  filterBy?: { field: string; formField: string }
  /** Muestra y envía el campo solo cuando otro campo del formulario tiene el valor indicado. */
  visibleWhen?: { field: string; equals: boolean | string | number }
  /** Para type='repeatable': texto del botón que agrega un elemento. */
  addLabel?: string
  /** Para type='repeatable': agrega un campo numérico editable por elemento. */
  numberField?: RepeatableNumberField
  /** Para type='repeatable': texto de resumen calculado a partir del payload del formulario. */
  summary?: (payload: Record<string, unknown>) => string | null
  /** Encabezado de sección que se dibuja antes del campo (solo en el formulario). */
  section?: string
  /** Ocupa toda la fila del formulario (ej. checkbox compacto o campo largo). */
  fullWidth?: boolean
  /** Para type='file': endpoint (ruta de la API) que recibe el archivo en FormData. */
  uploadEndpoint?: string
  /** Para type='file': clave del archivo en el FormData (por defecto, el nombre del campo). */
  uploadKey?: string
  /** Para type='file': value MIME aceptados, ej. 'image/png,image/jpeg'. */
  accept?: string
  /** Para type='file': tamaño máximo en KB. */
  maxSizeKB?: number
  /** Para type='file': texto de ayuda bajo el control (dimensiones recomendadas). */
  hint?: string
  /** Para type='ubigeo': claves de payload en orden [departamento, provincia, distrito]. */
  parts?: string[]
}

export type ColumnKind = 'text' | 'badge' | 'date' | 'datetime' | 'boolean' | 'relation' | 'currency'

export interface ColumnConfig {
  key: string
  label: string
  kind?: ColumnKind
  /** Para kind='relation': ruta anidada, ej. 'usuario.email' */
  path?: string
  /** Une varios campos/rutas con espacio, ej. ['nombres', 'apellidos'] */
  parts?: string[]
  /** Etiquetas para boolean: [valorFalse, valorTrue] */
  booleanLabels?: [string, string]
  /** Badge sólido cuando el boolean es false (por defecto: cuando es true) */
  solidWhenFalse?: boolean
  /** Montos/cantidades: alineación derecha y números tabulares en tabla/detalle. */
  numeric?: boolean
}

export interface SelectSource {
  resource: string
  /** Campo(s) para armar la etiqueta; admite rutas anidadas como 'nivel.nombre' */
  labelField: string | string[]
  /** Campo cuyo valor se envía (default 'id'). Útil para guardar texto (ej. 'nombre'). */
  valueField?: string
  /** Tipo del valor enviado al backend (default 'number'). */
  valueType?: 'number' | 'string'
  /** Campo por el que ordenar la lista de opciones (default 'id') */
  sort?: string
  /** Filtros del listado del recurso, ej. [{ field: 'rol_id', value: 7 }] */
  fields?: Array<{ field: string; value: string | number | boolean }>
}

export interface FilterConfig {
  field: string
  label: string
  options: SelectOption[]
  containerClassName?: string
  /** Valor seleccionado por defecto (debe coincidir con el value de una opción). */
  defaultValue?: string
  /** Enviar el valor como número (filtros por id) para que el backend compare exacto. */
  numeric?: boolean
}

export interface CrudConfig {
  /** Prefijo del recurso en la API, ej. 'anio-lectivo' */
  resource: string
  /** Ruta del menú, ej. '/anio-lectivo' */
  ruta: string
  title: string
  /** Nombre en singular para diálogos ("Nuevo periodo"), por defecto title */
  singular?: string
  description?: string
  queryKey: string
  initialSort?: string
  initialDirection?: 'asc' | 'desc'
  perPage?: number
  /** Campo whitelist del backend para la búsqueda de texto; la función resuelve
   *  el campo a partir de lo que escribe el usuario (ej. DNI o código). */
  searchField?: string | ((valor: string) => string)
  searchPlaceholder?: string
  columns: ColumnConfig[]
  fields: FieldConfig[]
  filters?: FilterConfig[]
  selectSources?: Record<string, SelectSource>
  /** Valores fijos: filtran el listado, se ocultan del formulario y se envían siempre. */
  fixedFields?: Record<string, string | number | boolean>
  /** Oculta el botón "Nuevo" (el alta se hace desde otro flujo). */
  hideCreate?: boolean
  /** Filtrado en cliente sobre las filas ya cargadas (post-paginación del servidor). */
  rowFilter?: (row: Record<string, unknown>) => boolean
  /** Se ejecuta tras crear un registro (para crear registros derivados). */
  onCreated?: (record: Record<string, unknown>) => void | Promise<void>
  /** Transforma el payload antes de enviarlo al backend. */
  beforeSubmit?: (payload: Record<string, unknown>) => Record<string, unknown>
  /** Validación adicional del formulario; devuelve un mensaje de error o null si es válido. */
  validate?: (payload: Record<string, unknown>) => string | null
  /** Ancho del diálogo del formulario ('md' 512px, 'lg' 672px, 'xl' 896px). */
  modalSize?: 'md' | 'lg' | 'xl'
  /** Columnas del formulario (2 por defecto; 3 en formularios largos para evitar scroll). */
  formColumns?: 2 | 3
  /** Antepone una columna "N.º" con la numeración correlativa de las filas. */
  showRowNumber?: boolean
  /** Ordena, agrupa o limpia las filas ya cargadas antes de mostrarlas en la tabla. */
  transformRows?: (rows: Record<string, unknown>[]) => Record<string, unknown>[]
}

/** Lee un valor anidado tipo 'usuario.email' de un registro. */
export function getNestedValue(record: Record<string, unknown>, path: string): unknown {
  let current: unknown = record
  for (const segment of path.split('.')) {
    if (current === null || current === undefined || typeof current !== 'object') return undefined
    const source = current as Record<string, unknown>
    const snake = segment.replace(/[A-Z]/g, (match) => `_${match.toLowerCase()}`)
    current = source[segment] ?? source[snake]
  }
  return current
}
