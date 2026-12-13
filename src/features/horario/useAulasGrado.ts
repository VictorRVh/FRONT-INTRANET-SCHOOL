import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { horarioApi } from './api'

/** Aulas del grado en el año lectivo, con el aula activa ya resuelta. */
export function useAulasGrado(anioId: number, gradoId: number, initialAulaId: number | null = null) {
  const [aulaId, setAulaId] = useState<number | null>(initialAulaId)

  const query = useQuery({
    queryKey: ['horario', 'aulas', gradoId, anioId],
    queryFn: () => horarioApi.aulas(gradoId, anioId),
  })

  const aulas = query.data?.data ?? []
  const aulaActual = aulas.find((aula) => aula.id === aulaId) ?? aulas[0] ?? null

  return { query, aulas, aulaActual, selectAula: setAulaId }
}
