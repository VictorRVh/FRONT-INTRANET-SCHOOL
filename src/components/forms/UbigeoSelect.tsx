import { useMemo } from 'react'
import { Combobox } from '@/components/ui/Combobox'
import { Input } from '@/components/ui/Input'
import { DEPARTAMENTOS_UBIGEO } from '@/data/ubigeo-peru'

/** Valor centinela: al elegir «Otro» se abre un campo de texto libre. */
const OTRO = 'OTRO'

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function coincide(nombres: readonly string[], valor: string): boolean {
  return nombres.some((nombre) => normalizar(nombre) === normalizar(valor))
}

export interface UbigeoValor {
  departamento: string
  provincia: string
  distrito: string
}

interface UbigeoSelectProps {
  departamento: string
  provincia: string
  distrito: string
  /** Cambia el triple completo: al elegir departamento se limpian provincia y distrito. */
  onChange: (siguiente: UbigeoValor) => void
  errores?: { departamento?: string; provincia?: string; distrito?: string }
  etiquetas?: { departamento?: string; provincia?: string; distrito?: string }
  /** Desactiva los tres campos (p. ej. cuando el país no es Perú). */
  deshabilitado?: boolean
}

/**
 * Selector Departamento → Provincia → Distrito con todos los ubigeos del Perú.
 * Escribe en el mismo campo para buscar y solo se puede elegir de la lista;
 * «Otro» abre un texto libre para especificar nombres aún no registrados.
 */
export function UbigeoSelect({
  departamento,
  provincia,
  distrito,
  onChange,
  errores,
  etiquetas,
  deshabilitado = false,
}: UbigeoSelectProps) {
  // Coincidencia tolerante a mayúsculas/tildes (datos heredados de la BD).
  const depActual = useMemo(
    () =>
      DEPARTAMENTOS_UBIGEO.find(
        (dep) => normalizar(dep.nombre) === normalizar(departamento),
      ),
    [departamento],
  )
  const provActual = useMemo(
    () =>
      depActual?.provincias.find(
        (prov) => normalizar(prov.nombre) === normalizar(provincia),
      ),
    [depActual, provincia],
  )

  const nombresProvincia = useMemo(
    () => depActual?.provincias.map((prov) => prov.nombre) ?? [],
    [depActual],
  )
  const nombresDistrito = useMemo(() => provActual?.distritos ?? [], [provActual])

  // Texto libre: «Otro» elegido o un valor que no está en el listado.
  const provinciaLibre =
    provincia === OTRO || (provincia !== '' && !coincide(nombresProvincia, provincia))
  const distritoLibre =
    provinciaLibre ||
    distrito === OTRO ||
    (distrito !== '' && !coincide(nombresDistrito, distrito))

  const opcionesDepartamento = useMemo(
    () => DEPARTAMENTOS_UBIGEO.map((dep) => ({ value: dep.nombre, label: dep.nombre })),
    [],
  )
  const opcionesProvincia = useMemo(
    () => [
      ...(depActual?.provincias.map((prov) => ({ value: prov.nombre, label: prov.nombre })) ??
        []),
      { value: OTRO, label: OTRO },
    ],
    [depActual],
  )
  const opcionesDistrito = useMemo(
    () => [
      ...(provActual?.distritos.map((dist) => ({ value: dist, label: dist })) ?? []),
      { value: OTRO, label: OTRO },
    ],
    [provActual],
  )

  const etiquetaProvincia = etiquetas?.provincia ?? 'Provincia'
  const etiquetaDistrito = etiquetas?.distrito ?? 'Distrito'

  return (
    <>
      <Combobox
        label={etiquetas?.departamento ?? 'Departamento'}
        options={opcionesDepartamento}
        value={departamento}
        onChange={(valor) => onChange({ departamento: valor, provincia: '', distrito: '' })}
        error={errores?.departamento}
        disabled={deshabilitado}
        placeholder="Escribe para buscar…"
      />

      {provinciaLibre ? (
        <Input
          label={etiquetaProvincia}
          value={provincia === OTRO ? '' : provincia}
          onChange={(event) =>
            onChange({ departamento, provincia: event.target.value, distrito: '' })
          }
          error={errores?.provincia}
          disabled={deshabilitado}
          maxLength={60}
          placeholder="Escribe el nombre"
        />
      ) : (
        <Combobox
          label={etiquetaProvincia}
          options={opcionesProvincia}
          value={provincia}
          onChange={(valor) => onChange({ departamento, provincia: valor, distrito: '' })}
          error={errores?.provincia}
          disabled={deshabilitado || departamento === ''}
          placeholder={departamento === '' ? 'Elige un departamento' : 'Escribe para buscar…'}
        />
      )}

      {distritoLibre ? (
        <Input
          label={etiquetaDistrito}
          value={distrito === OTRO ? '' : distrito}
          onChange={(event) =>
            onChange({ departamento, provincia, distrito: event.target.value })
          }
          error={errores?.distrito}
          disabled={deshabilitado}
          maxLength={60}
          placeholder="Escribe el nombre"
        />
      ) : (
        <Combobox
          label={etiquetaDistrito}
          options={opcionesDistrito}
          value={distrito}
          onChange={(valor) => onChange({ departamento, provincia, distrito: valor })}
          error={errores?.distrito}
          disabled={deshabilitado || provincia === ''}
          placeholder={provincia === '' ? 'Elige una provincia' : 'Escribe para buscar…'}
        />
      )}
    </>
  )
}
