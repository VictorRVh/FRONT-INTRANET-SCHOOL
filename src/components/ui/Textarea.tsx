import { useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
}

export function Textarea({ label, error, id, className = '', ...props }: TextareaProps) {
  const autoId = useId()
  const inputId = id ?? autoId

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-xs font-medium text-gray-700">{label}</label>
      <textarea
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`w-full rounded-lg border border-gray-500 bg-white px-4 py-2 text-sm text-gray-900 focus:outline-2 focus:outline-offset-1 focus:outline-gray-500 ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-gray-700">{error}</p>}
    </div>
  )
}
