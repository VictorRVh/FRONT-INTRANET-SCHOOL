import type { SelectOption } from '@/components/ui/Select'

/** Opción vacía por defecto ("Selecciona…"). */
export const vacio = (label = 'Selecciona…'): SelectOption => ({ value: '', label })

export const siNo: SelectOption[] = [vacio(), { value: '1', label: 'Sí' }, { value: '0', label: 'No' }]

export const tipoDocumento: SelectOption[] = [
  vacio(),
  { value: 'DNI', label: 'DNI' },
  { value: 'CE', label: 'CE' },
  { value: 'PTP', label: 'PTP' },
  { value: 'Otro', label: 'Otro' },
]

export const sexo: SelectOption[] = [
  vacio(),
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Femenino' },
]

export const parentesco: SelectOption[] = [
  vacio(),
  { value: 'Madre', label: 'Madre' },
  { value: 'Padre', label: 'Padre' },
  { value: 'Abuelo/a', label: 'Abuelo/a' },
  { value: 'Hermano/a', label: 'Hermano/a' },
  { value: 'Tutor/a', label: 'Tutor/a' },
  { value: 'Otro', label: 'Otro' },
]

export const turno: SelectOption[] = [vacio(), { value: 'Mañana', label: 'Mañana' }, { value: 'Tarde', label: 'Tarde' }]

export const origen: SelectOption[] = [
  vacio(),
  { value: 'Nuevo', label: 'Nuevo' },
  { value: 'Traslado', label: 'Traslado' },
  { value: 'Reingreso', label: 'Reingreso' },
]

export const modalidad: SelectOption[] = [
  vacio(),
  { value: 'EBR', label: 'EBR (Regular)' },
  { value: 'EBE', label: 'EBE (Especial)' },
  { value: 'EBA', label: 'EBA (Alternativa)' },
]

export const nivel: SelectOption[] = [
  vacio(),
  { value: 'Inicial', label: 'Inicial' },
  { value: 'Primaria', label: 'Primaria' },
  { value: 'Secundaria', label: 'Secundaria' },
]

export const conQuienVive: SelectOption[] = [
  vacio(),
  { value: 'Padres', label: 'Padres' },
  { value: 'Madre', label: 'Madre' },
  { value: 'Padre', label: 'Padre' },
  { value: 'Abuelos/a', label: 'Abuelos/a' },
  { value: 'Tutor/a', label: 'Tutor/a' },
  { value: 'Otros familiares', label: 'Otros familiares' },
]

/** Ciclos disponibles según el nivel elegido (Anexo I, sección F). */
export function ciclosDe(nivelValue: string): SelectOption[] {
  let valores: string[] = []
  if (nivelValue === 'Inicial') valores = ['I', 'II']
  else if (nivelValue === 'Primaria') valores = ['I', 'II', 'III', 'IV', 'V', 'VI']
  else if (nivelValue === 'Secundaria') valores = ['I', 'II', 'III', 'IV', 'V']
  return [vacio(), ...valores.map((valor) => ({ value: valor, label: valor }))]
}

/** Grados disponibles según el nivel elegido (Inicial se registra por edad). */
export function gradosDe(nivelValue: string): SelectOption[] {
  if (nivelValue === 'Inicial') {
    return [
      vacio(),
      { value: '3', label: '3 años' },
      { value: '4', label: '4 años' },
      { value: '5', label: '5 años' },
    ]
  }
  const hasta = nivelValue === 'Secundaria' ? 5 : 6
  const grados: SelectOption[] = []
  for (let grado = 1; grado <= hasta; grado++) {
    grados.push({ value: String(grado), label: `${grado}°` })
  }
  return [vacio(), ...grados]
}

/** Autoidentificación étnica (categorías INEI, Censo 2017). */
export const etnia: SelectOption[] = [
  vacio(),
  { value: 'Quechua', label: 'Quechua' },
  { value: 'Aimara', label: 'Aimara' },
  { value: 'Asháninka', label: 'Asháninka' },
  { value: 'Awajún', label: 'Awajún' },
  { value: 'Shipibo', label: 'Shipibo' },
  { value: 'Otro pueblo indígena u originario', label: 'Otro pueblo indígena u originario' },
  { value: 'Afroperuano', label: 'Afroperuano' },
  { value: 'Mestizo', label: 'Mestizo' },
  { value: 'Blanco', label: 'Blanco' },
  { value: 'Asiático', label: 'Asiático' },
  { value: 'Otro', label: 'Otro' },
]
