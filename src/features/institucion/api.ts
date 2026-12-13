import { fetchAll } from '@/features/shared/api'
import type { Curso, Grado, Nivel } from '@/lib/catalogos'

export const institucionApi = {
  niveles: () => fetchAll<Nivel>('nivel', { sort: 'orden' }),
  grados: () => fetchAll<Grado>('grado', { sort: 'orden' }),
  cursos: () => fetchAll<Curso>('curso', { sort: 'nombre' }),
}
