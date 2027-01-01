import type { BloqueHorario, Docente } from '@/features/shared/api'

export function nombreDocente(docente?: Docente | null): string {
  if (!docente) return 'Sin docente'
  return [docente.nombres, docente.apellido_paterno, docente.apellido_materno]
    .filter(Boolean)
    .join(' ')
}

export function claveSlot(diaSemanaId: number, bloqueHorarioId: number): string {
  return `${diaSemanaId}|${bloqueHorarioId}`
}

export function esBloqueRecreo(bloque?: Pick<BloqueHorario, 'tipo'> | null): boolean {
  const tipo = (bloque?.tipo ?? '').trim().toLowerCase()
  return tipo === 'recreo' || tipo === 'receso'
}

export function etiquetaTipoBloque(bloque?: Pick<BloqueHorario, 'tipo'> | null): string {
  return esBloqueRecreo(bloque) ? 'Recreo' : 'Sesión'
}

