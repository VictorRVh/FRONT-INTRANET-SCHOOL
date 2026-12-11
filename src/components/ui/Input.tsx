import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  labelHidden?: boolean
}

export function Input({
  label,
  error,
  id,
  labelHidden = false,
  className = '',
  ...props
}: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={inputId}
        className={labelHidden ? 'sr-only' : 'text-xs font-medium text-zinc-600'}
      >
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`h-8 w-full rounded-lg border-0 bg-zinc-100 px-3 text-sm text-zinc-900 placeholder:text-zinc-500 focus:bg-white focus:outline-2 focus:outline-offset-1 disabled:opacity-50 ${
          error ? 'focus:outline-zinc-900' : 'focus:outline-zinc-400'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-zinc-700">{error}</p>}
    </div>
  )
}
