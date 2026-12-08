export interface Envelope<T> {
  success: boolean
  message: string
  data: T
}

export interface ErrorEnvelope {
  success: false
  message: string
  errors?: Record<string, string[]>
}

export interface Pagination {
  total: number
  perPage: number
  currentPage: number
  lastPage: number
  from: number
  to: number
}

export interface Paginated<T> {
  data: T[]
  pagination: Pagination
}

export interface PermisoMenu {
  ver: boolean
  crear: boolean
  editar: boolean
  eliminar: boolean
}

export interface Menu {
  id: number
  menu_padre_id: number | null
  nombre: string
  icono: string | null
  ruta: string | null
  orden: number
  es_visible?: boolean
  es_tecnico?: boolean
  permisos: PermisoMenu
}

export interface Rol {
  id: number
  nombre: string
  slug: string
  descripcion?: string | null
  area?: string | null
  nivel_privilegio: number | null
  es_sistema?: boolean | number
}

export interface Usuario {
  id: number
  rol_id: number
  nombres: string
  apellidos: string
  apellido_paterno?: string | null
  apellido_materno?: string | null
  dni?: string | null
  email?: string | null
  telefono?: string | null
  celular?: string | null
  direccion?: string | null
  codigo_modular?: string | null
  cargo?: string | null
  colegiatura?: string | null
  especialidad?: string | null
  codigo?: string | null
  fecha_nacimiento?: string | null
  ocupacion?: string | null
  avatar_url?: string | null
  activo: boolean
  must_change_password?: boolean
  rol: Rol | null
  menus?: Menu[]
}

export interface LoginResponse {
  usuario: Usuario
  token: string
}
