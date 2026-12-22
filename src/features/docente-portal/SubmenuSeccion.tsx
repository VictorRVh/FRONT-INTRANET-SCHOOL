import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { docenteApi } from '@/features/shared/api'

const ITEMS_BASE = [
  { id: 'estudiantes', label: 'Estudiantes' },
  { id: 'asistencia', label: 'Asistencia' },
  { id: 'planificacion', label: 'Planificación' },
  { id: 'evaluacion', label: 'Evaluación' },
  { id: 'convivencia', label: 'Convivencia' },
]

/** Módulos que se abren desde el submenú de una sección. */
const MODULOS = new Set(['asistencia', 'planificacion', 'evaluacion', 'convivencia'])

interface SubmenuSeccionProps {
  grupoId: number
  activeId: string
}

/**
 * Submenú de una sección. Vive dentro del contenido, encima del encabezado,
 * y se mantiene visible al entrar a los módulos del docente.
 */
export function SubmenuSeccion({ grupoId, activeId }: SubmenuSeccionProps) {
  const navigate = useNavigate()
  const grupos = useQuery({
    queryKey: ['docente', 'grupos'],
    queryFn: docenteApi.grupos,
    enabled: grupoId > 0,
  })

  // RN-12: Tutoría solo existe con cargo Tutor en el aula del grupo.
  const esTutor = (grupos.data ?? []).some(
    (grupo) => grupo.grupo_id === grupoId && grupo.es_tutor,
  )
  const items = esTutor ? [...ITEMS_BASE, { id: 'tutoria', label: 'Tutoría' }] : ITEMS_BASE
  const sufijoGrupo = grupoId > 0 ? `?grupo=${grupoId}` : ''

  const seleccionar = (id: string) => {
    if (MODULOS.has(id)) {
      navigate(`/docente/${id}${sufijoGrupo}`)
      return
    }
    const separador = sufijoGrupo ? '&' : '?'
    navigate(`/docente/grupos${sufijoGrupo}${separador}docenteTab=${id}`)
  }

  return (
    <TabNavigation items={items} activeId={activeId} label="Sección" onSelect={seleccionar} />
  )
}
