import { Spinner } from './Spinner'

interface LoadingBlockProps {
  /** Espaciado vertical del bloque; por defecto py-16 (128px). */
  className?: string
}

/** Estado de carga centrado para contenido embebido (pasos, paneles, grillas). */
export function LoadingBlock({ className = 'py-16' }: LoadingBlockProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Spinner />
    </div>
  )
}
