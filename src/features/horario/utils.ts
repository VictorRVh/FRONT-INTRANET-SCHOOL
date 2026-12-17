import type { Docente } from '@/features/shared/api'

export function nombreDocente(docente?: Docente | null): string {
  if (!docente) return 'Sin docente'
  return [docente.nombres, docente.apellido_paterno, docente.apellido_materno]
    .filter(Boolean)
    .join(' ')
}

export function claveSlot(diaSemanaId: number, bloqueHorarioId: number): string {
  return `${diaSemanaId}|${bloqueHorarioId}`
}

