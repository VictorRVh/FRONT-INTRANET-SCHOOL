import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Pestaña activa del portal docente.
 *
 * El Navbar (AppShell) escribe `docenteTab` y la página lo lee, igual que el
 * precedente `/anio-lectivo`. Un valor heredado de otra sección se descarta y
 * se usa el valor por defecto.
 */
export function usePestanaDocente(
  validas: readonly string[],
  porDefecto: string,
): [string, (id: string) => void] {
  const [params, setParams] = useSearchParams()
  const valor = params.get('docenteTab')
  const pestana = valor && validas.includes(valor) ? valor : porDefecto

  const cambiar = useCallback(
    (id: string) => {
      setParams((prev) => {
        const siguiente = new URLSearchParams(prev)
        siguiente.set('docenteTab', id)
        return siguiente
      })
    },
    [setParams],
  )

  return [pestana, cambiar]
}

/** Nombres de los 12 meses en minúsculas, para el selector del resumen. */
export const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]
