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
}

export function Select({ label, options, error, id, labelHidden = false, className = '', ...props }: SelectProps) {
  const autoId = useId()
  const selectId = id ?? autoId

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={selectId}
        className={labelHidden ? 'sr-only' : 'text-xs font-medium text-zinc-600'}
      >
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        className={`h-9 w-full rounded-none border bg-white px-2.5 text-sm text-zinc-900 focus:outline-2 focus:outline-offset-0 disabled:opacity-50 ${
          error ? 'border-zinc-900/40 focus:outline-zinc-900' : 'border-zinc-300 focus:outline-zinc-400'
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
