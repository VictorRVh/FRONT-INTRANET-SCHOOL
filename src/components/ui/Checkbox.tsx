import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
}

export function Checkbox({ label, id, className = '', ...props }: CheckboxProps) {
  const autoId = useId()
  const checkboxId = id ?? autoId

  return (
    <div className="flex items-center gap-2">
      <input
        id={checkboxId}
        type="checkbox"
        className={`size-4 shrink-0 rounded-none border-zinc-400 accent-zinc-900 ${className}`}
        {...props}
      />
      <label htmlFor={checkboxId} className="select-none text-sm text-zinc-700">
        {label}
      </label>
    </div>
  )
}
