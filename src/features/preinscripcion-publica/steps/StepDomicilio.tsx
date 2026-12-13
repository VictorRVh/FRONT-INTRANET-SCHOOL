import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { UbigeoSelect } from '@/components/forms/UbigeoSelect'
import { siNo } from '../options'
import type { StepProps } from '../types'

/** Sección C: domicilio actual del estudiante. */
export function StepDomicilio({ form, set, errors }: StepProps) {
  return (
    <section>
      <div className="flex flex-wrap items-baseline gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Domicilio actual</h2>
        <p className="text-sm text-gray-600">Sección C: donde vive el estudiante hoy.</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <UbigeoSelect
          departamento={form.departamento}
          provincia={form.provincia}
          distrito={form.distrito}
          onChange={(siguiente) => {
            set('departamento', siguiente.departamento)
            set('provincia', siguiente.provincia)
            set('distrito', siguiente.distrito)
          }}
          errores={{
            departamento: errors.departamento,
            provincia: errors.provincia,
            distrito: errors.distrito,
          }}
        />
        <Input
          label="Dirección"
          value={form.direccion}
          onChange={(event) => set('direccion', event.target.value)}
          error={errors.direccion}
          maxLength={150}
          placeholder="Jr. / Av. / Calle / Pasaje"
          required
        />
        <Select
          label="¿Cuenta con dispositivos electrónicos?"
          options={siNo}
          value={form.tiene_dispositivos}
          onChange={(event) => set('tiene_dispositivos', event.target.value)}
        />
        <Select
          label="¿Cuenta con internet en casa?"
          options={siNo}
          value={form.tiene_internet}
          onChange={(event) => set('tiene_internet', event.target.value)}
        />
      </div>
    </section>
  )
}
