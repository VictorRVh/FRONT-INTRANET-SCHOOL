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
    <div className="flex flex-col gap-2">
      <label
        htmlFor={inputId}
        className={labelHidden ? 'sr-only' : 'text-xs font-medium text-gray-700'}
      >
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`h-8 w-full rounded-lg border border-gray-500 bg-white px-4 text-sm text-gray-900 placeholder:text-gray-600 focus:outline-2 focus:outline-offset-1 disabled:opacity-50 ${
          error ? 'focus:outline-gray-900' : 'focus:outline-gray-500'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-gray-700">{error}</p>}
    </div>
  )
}
