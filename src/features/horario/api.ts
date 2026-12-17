import { useState } from 'react'
import { useApiList } from '@/features/shared/api'
import type { Aula, BloqueHorario } from '@/features/shared/api'

/** Aulas del grado en el año lectivo, con el aula activa ya resuelta. */
export function useAulasGrado(anioId: number, gradoId: number, initialAulaId: number | null = null) {
  const query = useApiList<Aula>('aula', {
    fields: [
      { field: 'grado_id', value: gradoId },
      { field: 'anio_lectivo_id', value: anioId },
    ],
  })

  const [aulaId, setAulaId] = useState<number | null>(initialAulaId)
  const aulas = query.data?.data ?? []
  const aulaActual = aulas.find((aula) => aula.id === aulaId) ?? aulas[0] ?? null

  return { query, aulas, aulaActual, selectAula: setAulaId }
}

function normalizar(valor: string | null | undefined): string {
  return (valor ?? '').trim().toLowerCase()
}

/**
 * Bloques del nivel con respaldo a los generales (sin nivel).
 * El backend aplica la misma regla al generar el horario y devolver la grilla.
 */
export function useBloquesNivel(nivel: string | null | undefined, enabled = true) {
  const query = useApiList<BloqueHorario>('bloque-horario', { sort: 'orden' }, { enabled })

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
