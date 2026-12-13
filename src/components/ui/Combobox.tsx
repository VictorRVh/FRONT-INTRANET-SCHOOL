import { useId, useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CaretDown } from '@phosphor-icons/react'
import type { SelectOption } from './Select'

interface ComboboxProps {
  label: string
  options: SelectOption[]
  value: string
  onChange: (valor: string) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  labelHidden?: boolean
  containerClassName?: string
  textoVacio?: string
}

/** Coincidencia ignorando mayúsculas y tildes (p. ej. "junin" → "Junín"). */
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Combobox con búsqueda: escribe en el mismo input para filtrar y solo
 * puedes elegir una opción de la lista (sin texto libre).
 */
export function Combobox({
  label,
  options,
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  labelHidden = false,
  containerClassName = '',
  textoVacio = 'Sin coincidencias',
}: ComboboxProps) {
  const inputId = useId()
  const [abierto, setAbierto] = useState(false)
  const [consulta, setConsulta] = useState('')
  const [resaltado, setResaltado] = useState(0)

  const etiqueta = useMemo(
    () => options.find((opcion) => opcion.value === value)?.label ?? value,
    [options, value],
  )

  const filtradas = useMemo(() => {
    if (!abierto) return options
    const texto = normalizar(consulta)
    if (texto === '') return options
    return options.filter((opcion) => normalizar(opcion.label).includes(texto))
  }, [abierto, consulta, options])

  function abrir() {
    if (disabled) return
    setAbierto(true)
    setConsulta('')
    setResaltado(0)
  }

  function cerrar() {
    setAbierto(false)
    setConsulta('')
  }

  function elegir(opcion: SelectOption) {
    onChange(opcion.value)
    cerrar()
  }

  function alPresionar(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!abierto) {
        abrir()
        return
      }
      setResaltado((actual) => Math.min(actual + 1, filtradas.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setResaltado((actual) => Math.max(actual - 1, 0))
    } else if (event.key === 'Enter') {
      if (abierto && filtradas[resaltado]) {
        event.preventDefault()
        elegir(filtradas[resaltado])
      }
    } else if (event.key === 'Escape' && abierto) {
      cerrar()
    }
  }

  return (
    <div className={`flex flex-col gap-2 ${containerClassName || 'w-full'}`}>
      <label
        htmlFor={inputId}
        className={labelHidden ? 'sr-only' : 'text-xs font-medium text-gray-700'}
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={abierto}
          aria-autocomplete="list"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          disabled={disabled}
          placeholder={placeholder}
          value={abierto ? consulta : etiqueta}
          onChange={(event) => {
            setConsulta(event.target.value)
            setResaltado(0)
            if (!abierto) setAbierto(true)
          }}
          onFocus={abrir}
          onBlur={cerrar}
          onKeyDown={alPresionar}
          className={`h-8 w-full rounded-lg border border-gray-500 bg-white py-1 pl-4 pr-8 text-sm text-gray-900 placeholder:text-gray-600 focus:outline-2 focus:outline-offset-1 disabled:opacity-50 ${
            error ? 'focus:outline-gray-900' : 'focus:outline-gray-500'
          }`}
        />
        <CaretDown
          size={14}
          weight="bold"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
        />
        {abierto && (
          <ul className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-lg border border-gray-500 bg-white py-1 shadow-[0_4px_16px_rgba(0,0,0,.06)]">
            {filtradas.length === 0 && (
              <li className="px-3 py-2 text-xs text-gray-600">{textoVacio}</li>
            )}
            {filtradas.map((opcion, indice) => (
              <li key={opcion.value}>
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => elegir(opcion)}
                  onMouseEnter={() => setResaltado(indice)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-1.5 text-left text-sm transition-colors duration-200 ease-out ${
                    indice === resaltado
                      ? 'bg-gray-100 text-gray-900'
                      : 'text-gray-700 hover:bg-gray-50'
                  } ${opcion.value === value ? 'font-medium' : ''}`}
                >
                  <span>{opcion.label}</span>
                  {opcion.value === value && (
                    <span className="text-xs text-gray-600" aria-hidden>
                      ✓
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && <p className="text-xs text-gray-700">{error}</p>}
    </div>
  )
}
