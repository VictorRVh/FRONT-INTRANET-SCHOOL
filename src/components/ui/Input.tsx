import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  labelHidden?: boolean
  hint?: string
  inputKind?: 'text' | 'numeric'
}

export function Input({
  label,
  error,
  id,
  labelHidden = false,
  hint,
  inputKind,
  className = '',
  onChange,
  placeholder,
  inputMode,
  type,
  ...props
}: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const labelNormalizado = label.trim().toLowerCase()
  const esEtiquetaMixta =
    labelNormalizado.includes('correo') ||
    labelNormalizado.includes(' o ')
  const esEtiquetaNumerica =
    /^(dni\b|teléfono\b|telefono\b|celular\b|ruc\b|número\b|numero\b|número de\b|numero de\b|edad\b|orden\b|cantidad\b|capacidad\b|monto\b|precio\b|voucher\b)/.test(labelNormalizado)
  const esCampoNumerico =
    inputKind !== undefined
      ? inputKind === 'numeric'
      : type === 'number' || (!esEtiquetaMixta && esEtiquetaNumerica)
  const tipoFinal = esCampoNumerico ? 'text' : type
  const modoEntrada = esCampoNumerico
    ? type === 'number'
      ? 'decimal'
      : 'numeric'
    : inputMode
  const ayudaFinal =
    hint ??
    (labelNormalizado === 'dni'
      ? 'Ej. 12345678'
      : esCampoNumerico
        ? 'Solo números'
        : undefined)
  const placeholderFinal = placeholder ?? ayudaFinal

  function manejarCambio(event: React.ChangeEvent<HTMLInputElement>) {
    if (esCampoNumerico) {
      let valor = type === 'number'
        ? event.target.value.replace(/[^\d.,]/g, '').replace(',', '.')
        : event.target.value.replace(/\D/g, '')
      if (type === 'number') {
        const partes = valor.split('.')
        valor = partes.length > 1 ? `${partes.shift()}${partes.length ? `.${partes.join('')}` : ''}` : valor
      }
      if (valor !== event.target.value) event.target.value = valor
    }
    onChange?.(event)
  }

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
        type={tipoFinal}
        inputMode={modoEntrada}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint ? `${inputId}-hint` : undefined}
        onChange={manejarCambio}
        placeholder={placeholderFinal}
        className={`h-8 w-full rounded-lg border border-gray-300 bg-gray-75 px-4 text-sm text-gray-900 placeholder:text-gray-600 focus:border-gray-500 focus:outline-2 focus:outline-offset-1 disabled:opacity-50 ${
          error ? 'focus:outline-gray-900' : 'focus:outline-gray-500'
        } ${className}`}
        {...props}
      />
      {hint && (
        <p id={`${inputId}-hint`} className="text-xs text-gray-600">
          {hint}
        </p>
      )}
      {error && <p className="text-xs text-gray-700">{error}</p>}
    </div>
  )
}
