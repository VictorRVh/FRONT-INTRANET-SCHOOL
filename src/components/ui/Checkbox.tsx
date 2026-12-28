import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  labelClassName?: string
}

export function Checkbox({
  label,
  labelClassName = 'text-sm',
  id,
  className = '',
  ...props
}: CheckboxProps) {
  const autoId = useId()
  const checkboxId = id ?? autoId

  return (
    <div className="flex items-center gap-2">
      <input
        id={checkboxId}
        type="checkbox"
        className={`size-4 shrink-0 rounded border-gray-500 accent-gray-900 ${className}`}
        {...props}
      />
      <label htmlFor={checkboxId} className={`select-none text-gray-700 ${labelClassName}`}>
        {label}
      </label>
    </div>
  )
}
