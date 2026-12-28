/** Reglas de presentación y rango de notas (escala 0-20). */

export const NOTA_MINIMA = 0
export const NOTA_MAXIMA = 20
/** Desde 11 la nota se considera aprobatoria (azul); por debajo, roja. */
export const NOTA_APROBATORIA = 11

export function parseNota(texto: string): number | null {
  const limpio = texto.trim()
  if (limpio === '') return null
  const valor = Number(limpio)
  return Number.isFinite(valor) ? valor : null
}

/** Clase de color del texto según la nota: rojo (< 11) o azul (>= 11). */
export function claseColorNota(valor: number | null): string {
  if (valor === null) return 'text-gray-900'
  return valor >= NOTA_APROBATORIA ? 'text-blue-600' : 'text-red-600'
}

/**
 * Sanea lo que escribe el usuario en una celda de nota.
 * Devuelve el texto válido (0 a 20, sin signos) o `null` si debe ignorarse el cambio.
 */
export function sanearEntradaNota(valor: string): string | null {
  const normalizado = valor.replace(',', '.')
  if (!/^\d*(\.\d*)?$/.test(normalizado)) return null
  if (normalizado === '') return ''
  if (!/\d/.test(normalizado)) return null
  if (Number(normalizado) > NOTA_MAXIMA) return null
  return normalizado
}
