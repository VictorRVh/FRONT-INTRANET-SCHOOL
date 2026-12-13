import { Combobox } from '@/components/ui/Combobox'
import { LENGUAS } from '@/data/lenguas-peru'

interface LenguaSelectProps {
  label: string
  value: string
  onChange: (valor: string) => void
  error?: string
  placeholder?: string
}

/**
 * Selector de lengua reutilizable con las lenguas del Perú.
 * Incluye «Otro» como opción final para cualquier lengua no listada.
 */
export function LenguaSelect({ label, value, onChange, error, placeholder }: LenguaSelectProps) {
  return (
    <Combobox
      label={label}
      options={LENGUAS}
      value={value}
      onChange={onChange}
      error={error}
      placeholder={placeholder ?? 'Escribe para buscar…'}
      textoVacio="Sin coincidencias: elige «Otro»"
    />
  )
}
