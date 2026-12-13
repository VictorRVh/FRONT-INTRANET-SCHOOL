import { useQuery } from '@tanstack/react-query'
import { fetchAll } from '@/features/shared/api'
import type { BloqueHorario } from './api'

function normalizar(valor: string | null | undefined): string {
  return (valor ?? '').trim().toLowerCase()
}

/**
 * Bloques del nivel con respaldo a los generales (sin nivel).
 * El backend aplica la misma regla al generar el horario y devolver la grilla.
 */
export function useBloquesNivel(nivel: string | null | undefined, enabled = true) {
  const query = useQuery({
    queryKey: ['horario', 'bloques'],
    queryFn: () => fetchAll<BloqueHorario>('bloque-horario', { sort: 'orden' }),
    enabled,
  })

  const todos = query.data?.data ?? []
  const nivelNormalizado = normalizar(nivel)
  const delNivel = (bloque: BloqueHorario) =>
    nivelNormalizado !== '' && normalizar(bloque.nivel) === nivelNormalizado
  const esGeneral = (bloque: BloqueHorario) => normalizar(bloque.nivel) === ''
  const estaActivo = (bloque: BloqueHorario) => bloque.activo !== false

  const propios = todos.filter(delNivel)
  const generales = todos.filter(esGeneral)

  const propiosActivos = propios.filter(estaActivo)
  const generalesActivos = generales.filter(estaActivo)

  const bloques =
    propiosActivos.length > 0
      ? propiosActivos
      : generalesActivos.length > 0
        ? generalesActivos
        : todos.filter(estaActivo)

  return { query, propios, generales, bloques }
}
