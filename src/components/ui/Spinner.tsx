interface SpinnerProps {
  className?: string
  /** Catálogo de tamaños: sm=16, md=24, lg=32 (mini unit 8px). */
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
} as const

export function Spinner({ className = '', size = 'sm' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={`${SIZES[size]} animate-spin rounded-full border-2 border-gray-300 border-t-gray-900 ${className}`}
    />
  )
}
