import { Spinner } from './Spinner'

interface PageLoaderProps {
  label?: string
}

/**
 * Fallback de carga reutilizable (Suspense / lazy routes).
 * Ritmo: gap-4 (16px), etiqueta 12/16 (escala IBM), centrado en min-h-[50vh].
 * Movimiento: loop continuo de estado — rotación lineal en un solo eje, monocromo;
 * se detiene solo con `prefers-reduced-motion` (regla global en styles/index.css).
 */
export function PageLoader({ label = 'Cargando…' }: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-4"
    >
      <Spinner size="lg" />
      <span className="text-xs text-gray-600">{label}</span>
    </div>
  )
}
