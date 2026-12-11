import { useId } from 'react'
import type { SelectHTMLAttributes } from 'react'

export interface SelectOption {
  value: string
  label: string
  meta?: Record<string, unknown>
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: SelectOption[]
  error?: string
  labelHidden?: boolean
  containerClassName?: string
}

export function Select({
  label,
  options,
  error,
  id,
  labelHidden = false,
  containerClassName = '',
  className = '',
  ...props
}: SelectProps) {
  const autoId = useId()
  const selectId = id ?? autoId

  return (
    <div className={`flex flex-col gap-1 ${containerClassName || 'w-full'}`}>
      <label
        htmlFor={selectId}
        className={labelHidden ? 'sr-only' : 'text-xs font-medium text-zinc-600'}
      >
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        className={`h-8 w-full rounded-lg border-0 bg-zinc-100 px-3 text-sm text-zinc-900 focus:bg-white focus:outline-2 focus:outline-offset-1 disabled:opacity-50 ${
          error ? 'focus:outline-zinc-900' : 'focus:outline-zinc-400'
        } ${className}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-zinc-700">{error}</p>}
    </div>
  )
}
