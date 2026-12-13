import { Combobox } from '@/components/ui/Combobox'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { UbigeoSelect } from '@/components/forms/UbigeoSelect'
import { PAISES } from '@/data/paises'
import { nivel, siNo } from '../options'
import type { StepProps } from '../types'

const gradosPlano = [
  { value: '', label: 'Selecciona…' },
  { value: '1', label: '1°' },
  { value: '2', label: '2°' },
  { value: '3', label: '3°' },
  { value: '4', label: '4°' },
  { value: '5', label: '5°' },
  { value: '6', label: '6°' },
]

/** Sección G: información académica anterior. */
export function StepAcademica({ form, set, errors }: StepProps) {
  const estudio = form.estudio_previo === '1'

  return (
    <section>
      <div className="flex flex-wrap items-baseline gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Información académica anterior</h2>
        <p className="text-sm text-gray-600">
          Sección G: estudios previos del estudiante en otra institución.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Select
          label="¿Ha estudiado antes en otra institución?"
          options={siNo}
          value={form.estudio_previo}
          onChange={(event) => set('estudio_previo', event.target.value)}
        />

        {estudio ? (
          <>
            <Input
              label="Colegio de procedencia"
              value={form.colegio_procedencia}
              onChange={(event) => set('colegio_procedencia', event.target.value)}
              error={errors.colegio_procedencia}
              maxLength={150}
              required
            />
            <Input
              label="Código modular anterior"
              value={form.codigo_modular_anterior}
              onChange={(event) => set('codigo_modular_anterior', event.target.value)}
              maxLength={20}
            />
            <Combobox
              label="País de procedencia"
              options={PAISES}
              value={form.pais_procedencia}
              onChange={(valor) => {
                set('pais_procedencia', valor)
                if (valor !== 'Perú') {
                  set('departamento_procedencia', '')
                  set('provincia_procedencia', '')
                  set('distrito_procedencia', '')
                }
              }}
              error={errors.pais_procedencia}
            />
            <UbigeoSelect
              departamento={form.departamento_procedencia}
              provincia={form.provincia_procedencia}
              distrito={form.distrito_procedencia}
              onChange={(siguiente) => {
                set('departamento_procedencia', siguiente.departamento)
                set('provincia_procedencia', siguiente.provincia)
                set('distrito_procedencia', siguiente.distrito)
              }}
              errores={{
                departamento: errors.departamento_procedencia,
                provincia: errors.provincia_procedencia,
                distrito: errors.distrito_procedencia,
              }}
              etiquetas={{
                departamento: 'Departamento de procedencia',
                provincia: 'Provincia de procedencia',
                distrito: 'Distrito de procedencia',
              }}
              deshabilitado={form.pais_procedencia.toUpperCase() !== 'PERÚ'}
            />
            <Select
              label="Último nivel cursado"
              options={nivel}
              value={form.ultimo_nivel_cursado}
              onChange={(event) => set('ultimo_nivel_cursado', event.target.value)}
            />
            <Select
              label="Último grado cursado"
              options={gradosPlano}
              value={form.ultimo_grado_cursado}
              onChange={(event) => set('ultimo_grado_cursado', event.target.value)}
            />
            <Input
              label="Año escolar anterior"
              value={form.anio_escolar_anterior}
              onChange={(event) => set('anio_escolar_anterior', event.target.value.slice(0, 10))}
              maxLength={10}
              placeholder="2026"
            />
            <Input
              label="Situación académica"
              value={form.situacion_academica}
              onChange={(event) => set('situacion_academica', event.target.value)}
              maxLength={60}
              placeholder="ej. Promovido, reprobado"
            />
            <Input
              label="Motivo de traslado"
              value={form.motivo_traslado}
              onChange={(event) => set('motivo_traslado', event.target.value)}
              maxLength={150}
            />
          </>
        ) : (
          <p className="text-sm text-gray-600">
            {form.estudio_previo === '0'
              ? 'No aplica: el estudiante aún no ha estudiado en otra institución.'
              : 'Marca “Sí” si el estudiante ya estudió antes en otra institución.'}
          </p>
        )}
      </div>
    </section>
  )
}
