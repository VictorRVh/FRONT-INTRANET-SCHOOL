import { Select } from '@/components/ui/Select'
import type { Aula } from '@/features/shared/api'

interface AulaSelectProps {
  aulas: Aula[]
  valueId: number
  onChange: (aulaId: number) => void
  /** Oculta el control cuando el grado solo tiene un aula (vistas de consulta). */
  hideSingle?: boolean
  className?: string
}

export function AulaSelect({
  aulas,
  valueId,
  onChange,
  hideSingle = false,
  className = 'w-72',
}: AulaSelectProps) {
  if (aulas.length === 0 || (hideSingle && aulas.length === 1)) return null

  return (
    <Select
      label="Aula"
      containerClassName={className}
      options={aulas.map((aula) => ({ value: String(aula.id), label: aula.nombre }))}
      value={String(valueId)}
      onChange={(event) => onChange(Number(event.target.value))}
      disabled={aulas.length === 1}
    />
  )
}

