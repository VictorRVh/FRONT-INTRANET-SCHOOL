import { useState } from 'react'
import { Input } from '@/components/ui/Input'

interface FechaInputProps {
  label: string
  value: string
  onChange: (valor: string) => void
  error?: string
  required?: boolean
}

/**
 * Input de fecha con blindaje: el navegador deja en pantalla fechas
 * imposibles (31/02) aunque `value` quede vacío, lo que hacía aparecer
 * «Campo obligatorio» con una fecha a la vista. `validity.badInput`
 * detecta ese caso y el mensaje cambia a «Fecha inválida…»; se limpia
 * en cuanto entra una fecha real.
 */
export function FechaInput({ label, value, onChange, error, required }: FechaInputProps) {
  const [invalida, setInvalida] = useState(false)

  function confirmar(valor: string, fechaInvalida: boolean) {
    setInvalida(fechaInvalida)
    onChange(valor)
  }

  return (
    <Input
      label={label}
      type="date"
      value={value}
      required={required}
      onChange={(event) => confirmar(event.currentTarget.value, false)}
      onBlur={(event) => confirmar(event.currentTarget.value, event.currentTarget.validity.badInput)}
      error={invalida ? 'Fecha inválida: revisa el día, mes y año' : error}
    />
  )
}
