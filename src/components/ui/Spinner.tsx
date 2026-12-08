interface SpinnerProps {
  className?: string
}

export function Spinner({ className = '' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={`size-4 animate-spin rounded-[50%] border-2 border-zinc-300 border-t-zinc-900 ${className}`}
    />
  )
}
