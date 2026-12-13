import { Select } from '@/components/ui/Select'
import { ciclosDe, gradosDe, modalidad, nivel, origen, turno } from '../options'
import type { StepProps } from '../types'

/** Sección F: servicio educativo solicitado (nivel/grado filtrables en admin). */
export function StepServicio({ form, set, errors }: StepProps) {
  return (
    <section>
      <div className="flex flex-wrap items-baseline gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Servicio solicitado</h2>
        <p className="text-sm text-gray-600">
          Sección F: el nivel y grado al que postula el estudiante para {form.anio_lectivo}.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Select
          label="Nivel"
          options={nivel}
          value={form.nivel}
          onChange={(event) => set('nivel', event.target.value)}
          error={errors.nivel}
          required
        />
        <Select
          label="Ciclo"
          options={ciclosDe(form.nivel)}
          value={form.ciclo}
          onChange={(event) => set('ciclo', event.target.value)}
          error={errors.ciclo}
          disabled={form.nivel === ''}
          required
        />
        <Select
          label="Grado"
          options={gradosDe(form.nivel)}
          value={form.grado}
          onChange={(event) => set('grado', event.target.value)}
          error={errors.grado}
          disabled={form.nivel === ''}
          required
        />
        <Select
          label="Modalidad"
          options={modalidad}
          value={form.modalidad}
          onChange={(event) => set('modalidad', event.target.value)}
          error={errors.modalidad}
          required
        />
        <Select
          label="Turno solicitado"
          options={turno}
          value={form.turno_solicitado}
          onChange={(event) => set('turno_solicitado', event.target.value)}
          error={errors.turno_solicitado}
          required
        />
        <Select
          label="Tipo de ingreso"
          options={origen}
          value={form.origen_solicitud}
          onChange={(event) => set('origen_solicitud', event.target.value)}
          error={errors.origen_solicitud}
          required
        />
      </div>
    </section>
  )
}
