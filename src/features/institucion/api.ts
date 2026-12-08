import { fetchList } from '@/features/shared/api'
import type { ListQuery } from '@/features/shared/useList'

export interface Nivel {
  id: number
  nombre: string
  orden: number
  activo: boolean
}

export interface GradoArea {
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

function query(sort: string): ListQuery {
  return {
    perPage: 100,
    page: 1,
    sort,
    direction: 'asc',
    fields: [],
  }
}

export const institucionApi = {
  niveles: () => fetchList<Nivel>('nivel', query('orden')),
  grados: () => fetchList<GradoArea>('grado-area', query('orden')),
  cursos: () => fetchList<Curso>('curso', query('nombre')),
}
