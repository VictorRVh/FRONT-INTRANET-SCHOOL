import { Check } from '@phosphor-icons/react'

interface StepsProps {
  /** Etiquetas cortas de cada etapa (una por paso). */
  steps: string[]
  /** Índice de la etapa activa (base 0). */
  current: number
  /** Permite volver a una etapa ya completada (clic en el indicador). */
  onStepClick?: (index: number) => void
  className?: string
}

/**
 * Indicador de progreso por pasos (monochrome, IBM Plex).
 * Móvil: barra de progreso + etiqueta (un solo eje, 200ms ease-out).
 * Escritorio: círculos numerados con conector; el activo usa borde sólido.
 */
export function Steps({ steps, current, onStepClick, className = '' }: StepsProps) {
  const total = steps.length
  const pct = Math.round(((current + 1) / total) * 100)

  return (
    <nav aria-label="Progreso del formulario" className={className}>
      <div className="md:hidden">
        <p className="text-xs text-gray-600">
          Paso {current + 1} de {total} ·{' '}
          <span className="font-medium text-gray-900">{steps[current]}</span>
        </p>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-1 rounded-full bg-gray-900 transition-all duration-200 ease-out motion-reduce:transition-none"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <ol className="hidden md:flex md:items-start md:gap-1">
        {steps.map((label, index) => {
          const done = index < current
          const active = index === current
          const reachable = onStepClick !== undefined && (done || active)

          return (
            <li key={label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <div className="flex w-full items-center">
                {index > 0 && (
                  <span
                    className={`h-px flex-1 transition-colors duration-200 ease-out motion-reduce:transition-none ${
                      index <= current ? 'bg-gray-900' : 'bg-gray-300'
                    }`}
                  />
                )}
                <button
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  aria-label={`Etapa ${index + 1}: ${label}`}
                  disabled={!reachable}
                  onClick={() => onStepClick?.(index)}
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium transition-colors duration-200 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 ${
                    done
                      ? 'bg-gray-900 text-white enabled:hover:opacity-75'
                      : active
                        ? 'border-2 border-gray-900 bg-white text-gray-900 enabled:hover:bg-gray-50'
                        : 'border border-gray-300 bg-white text-gray-600'
                  } ${reachable ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  {done ? <Check size={14} weight="bold" /> : index + 1}
                </button>
                {index < total - 1 && (
                  <span
                    className={`h-px flex-1 transition-colors duration-200 ease-out motion-reduce:transition-none ${
                      index < current ? 'bg-gray-900' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
              <span
                className={`w-full max-w-20 text-center text-xs leading-tight break-words ${
                  active ? 'font-medium text-gray-900' : done ? 'text-gray-700' : 'text-gray-600'
                }`}
              >
                {label}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
