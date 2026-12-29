import { bloqueHorarioConfig } from '@/features/bloque-horario/config'
import type { CrudConfig } from '@/features/crud/types'

/**
 * Reutiliza el formulario de /bloque-horario fijando el nivel seleccionado.
 * El campo `nivel` se oculta y se envía siempre con el nivel actual.
 */
export function bloquesNivelConfig(nivel: string): CrudConfig {
  return {
    ...bloqueHorarioConfig,
    title: 'Bloques de horario',
    singular: 'bloque de horario',
    queryKey: 'bloque-horario',
    fixedFields: { ...(bloqueHorarioConfig.fixedFields ?? {}), nivel },
  }
}
