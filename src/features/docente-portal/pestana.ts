import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Pestaña activa del portal docente.
 *
 * El Navbar (AppShell) escribe `docenteTab`; las vistas embebidas pueden usar
 * un parámetro propio para conservar su subpestaña. Un valor inválido se
 * descarta y se usa el valor por defecto.
 */
export function usePestanaDocente(
  validas: readonly string[],
  porDefecto: string,
  parametro = 'docenteTab',
): [string, (id: string) => void] {
  const [params, setParams] = useSearchParams()
  const valor = params.get(parametro)
  const pestana = valor && validas.includes(valor) ? valor : porDefecto

  const cambiar = useCallback(
    (id: string) => {
      setParams((prev) => {
        const siguiente = new URLSearchParams(prev)
        siguiente.set(parametro, id)
        return siguiente
      })
    },
    [parametro, setParams],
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
