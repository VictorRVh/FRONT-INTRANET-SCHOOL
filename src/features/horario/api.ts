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
 * Bloques propios del nivel. Cada nivel administra sus propios bloques y no
 * se usan bloques generales ni de otro nivel.
 */
export function useBloquesNivel(nivel: string | null | undefined, enabled = true) {
  const query = useApiList<BloqueHorario>('bloque-horario', { sort: 'orden' }, { enabled })

  const todos = query.data?.data ?? []
  const nivelNormalizado = normalizar(nivel)
  const delNivel = (bloque: BloqueHorario) =>
    nivelNormalizado !== '' && normalizar(bloque.nivel) === nivelNormalizado
  const estaActivo = (bloque: BloqueHorario) => bloque.activo !== false

  const propios = todos.filter(delNivel)
  const bloques = propios.filter(estaActivo)

  return { query, propios, bloques }
}
