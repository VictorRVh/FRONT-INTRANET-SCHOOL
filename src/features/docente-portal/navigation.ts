import type { GrupoDocente } from '@/features/shared/api'

export const FILTROS_SECCIONES_DOCENTE = [
  { id: 'primaria', label: 'Primaria' },
  { id: 'secundaria', label: 'Secundaria' },
  { id: 'tutorados', label: 'Tutorados' },
]

export function nivelAulaDocente(aula: string): 'Primaria' | 'Secundaria' | 'Sin nivel' {
  const coincidencia = aula.match(/\b(Primaria|Secundaria)\b/i)
  if (!coincidencia) return 'Sin nivel'
  return coincidencia[1].toLowerCase() === 'secundaria' ? 'Secundaria' : 'Primaria'
}

export function nombreAulaCortaDocente(aula: string): string {
  const coincidencia = aula.match(/^(\S+)\s+(?:Primaria|Secundaria)\s+(\S+)/i)
  return coincidencia ? `${coincidencia[1]} ${coincidencia[2]}` : aula
}

export interface SeccionAsignadaDocente {
  key: string
  aula: string
  nivel: 'Primaria' | 'Secundaria' | 'Sin nivel'
  grupos: GrupoDocente[]
  curso: string
  totalEstudiantes: number
  esTutor: boolean
}

export const TARJETAS_SECCION_POR_PAGINA = 12

export function agruparSeccionesDocente(grupos: GrupoDocente[]): SeccionAsignadaDocente[] {
  const tarjetas = new Map<string, SeccionAsignadaDocente>()

  for (const grupo of grupos) {
    const curso = grupo.area_curricular ?? grupo.curso
    const key = `${grupo.aula_id}:${grupo.anio_lectivo}:${curso}`
    const tarjeta = tarjetas.get(key)
    if (tarjeta) {
      tarjeta.grupos.push(grupo)
      tarjeta.esTutor ||= grupo.es_tutor
      continue
    }

    tarjetas.set(key, {
      key,
      aula: grupo.aula,
      nivel: nivelAulaDocente(grupo.aula),
      grupos: [grupo],
      curso,
      totalEstudiantes: grupo.total_estudiantes,
      esTutor: grupo.es_tutor,
    })
  }

  return [...tarjetas.values()]
}
