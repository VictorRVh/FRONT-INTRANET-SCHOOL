/** Catálogos académicos compartidos entre módulos (una sola definición por entidad). */

export interface Nivel {
  id: number
  nombre: string
  orden: number
  activo: boolean
}

export interface Grado {
  id: number
  nivel_id: number
  nombre: string
  orden: number
  activo: boolean
}

export interface Curso {
  id: number
  nombre: string
  codigo: string | null
  activo: boolean
}
