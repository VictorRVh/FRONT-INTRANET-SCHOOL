import { createContext, useContext, useEffect, useRef } from 'react'

export interface PageBackValue {
  label: string
  onClick: () => void
}

interface PageBackContextValue {
  back: PageBackValue | null
  setBack: (back: PageBackValue | null) => void
}

export const PageBackContext = createContext<PageBackContextValue | null>(null)

/**
 * Registra la acción "Volver" de la vista actual para mostrarla en el Navbar,
 * a la izquierda de los breadcrumbs.
 */
export function usePageBack(back: { label?: string; onClick: () => void } | null) {
  const context = useContext(PageBackContext)
  const setBack = context?.setBack
  const onClickRef = useRef(back?.onClick)
  const active = back !== null
  const label = back?.label ?? 'Volver'
  const onClick = back?.onClick

  useEffect(() => {
    onClickRef.current = onClick
  }, [onClick])

  useEffect(() => {
    if (!setBack || !active) return
    setBack({ label, onClick: () => onClickRef.current?.() })
    return () => setBack(null)
  }, [setBack, active, label])
}
