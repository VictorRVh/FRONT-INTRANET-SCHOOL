import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-xs font-medium text-zinc-600">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`h-9 w-full rounded-none border bg-white px-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-2 focus:outline-offset-0 disabled:opacity-50 ${
          error ? 'border-zinc-900/40 focus:outline-zinc-900' : 'border-zinc-300 focus:outline-zinc-400'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-zinc-700">{error}</p>}
    </div>
  )
}
