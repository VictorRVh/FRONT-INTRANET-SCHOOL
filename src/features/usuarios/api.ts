import { deleteOne, fetchList, storeOne, updateOne, viewOne } from '@/features/shared/api'
import type { ListQuery } from '@/features/shared/useList'
import type { Paginated, Rol } from '@/lib/types'

export interface UsuarioCompleto {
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
  ultimo_acceso?: string | null
  rol: Rol | null
}

export interface UsuarioFormPayload {
  rol_id: number
  nombres: string
  apellido_paterno: string
  apellido_materno: string
  dni: string
  email: string | null
  password_hash?: string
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
  activo: boolean
  must_change_password?: boolean
}

export const usuariosApi = {
  list: (query: ListQuery): Promise<Paginated<UsuarioCompleto>> => fetchList<UsuarioCompleto>('usuario', query),
  view: (id: number) => viewOne<UsuarioCompleto>('usuario', id),
  store: (payload: UsuarioFormPayload) => storeOne<UsuarioCompleto>('usuario', payload),
  update: (id: number, payload: UsuarioFormPayload) =>
    updateOne<UsuarioCompleto>('usuario', { ...payload, id }),
  remove: (id: number) => deleteOne('usuario', id),
}
