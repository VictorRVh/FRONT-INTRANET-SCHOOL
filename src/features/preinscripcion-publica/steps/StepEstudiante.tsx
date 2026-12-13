import { Combobox } from '@/components/ui/Combobox'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { LenguaSelect } from '@/components/forms/LenguaSelect'
import { UbigeoSelect } from '@/components/forms/UbigeoSelect'
import { PAISES } from '@/data/paises'
import { etnia, sexo, siNo } from '../options'
import type { StepProps } from '../types'

/** Sección B: datos personales del estudiante. */
export function StepEstudiante({ form, set, errors }: StepProps) {
  return (
    <section>
      <div className="flex flex-wrap items-baseline gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Datos del estudiante</h2>
        <p className="text-sm text-gray-600">Sección B del Formulario Único de Matrícula.</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Input
          label="Apellido paterno"
          value={form.apellido_paterno}
          onChange={(event) => set('apellido_paterno', event.target.value)}
          error={errors.apellido_paterno}
          maxLength={50}
          required
        />
        <Input
          label="Apellido materno"
          value={form.apellido_materno}
          onChange={(event) => set('apellido_materno', event.target.value)}
          error={errors.apellido_materno}
          maxLength={50}
          required
        />
        <Input
          label="Nombres"
          value={form.nombres}
          onChange={(event) => set('nombres', event.target.value)}
          error={errors.nombres}
          maxLength={100}
          required
        />
        <Select
          label="Sexo"
          options={sexo}
          value={form.sexo}
          onChange={(event) => set('sexo', event.target.value)}
          error={errors.sexo}
          required
        />
        <Input
          label="Fecha de nacimiento"
          type="date"
          value={form.fecha_nacimiento}
          onChange={(event) => set('fecha_nacimiento', event.target.value)}
          onBlur={(event) => set('fecha_nacimiento', event.currentTarget.value)}
          error={errors.fecha_nacimiento}
          required
        />
        <Combobox
          label="País de nacimiento"
          options={PAISES}
          value={form.pais_nacimiento}
          onChange={(valor) => {
            set('pais_nacimiento', valor)
            if (valor !== 'Perú') {
              set('departamento_nacimiento', '')
              set('provincia_nacimiento', '')
              set('distrito_nacimiento', '')
            }
          }}
          error={errors.pais_nacimiento}
        />
        <UbigeoSelect
          departamento={form.departamento_nacimiento}
          provincia={form.provincia_nacimiento}
          distrito={form.distrito_nacimiento}
          onChange={(siguiente) => {
            set('departamento_nacimiento', siguiente.departamento)
            set('provincia_nacimiento', siguiente.provincia)
            set('distrito_nacimiento', siguiente.distrito)
          }}
          errores={{
            departamento: errors.departamento_nacimiento,
            provincia: errors.provincia_nacimiento,
            distrito: errors.distrito_nacimiento,
          }}
          etiquetas={{
            departamento: 'Departamento de nacimiento',
            provincia: 'Provincia de nacimiento',
            distrito: 'Distrito de nacimiento',
          }}
          deshabilitado={form.pais_nacimiento.toUpperCase() !== 'PERÚ'}
        />
        <LenguaSelect
          label="Lengua materna"
          value={form.lengua_materna}
          onChange={(valor) => set('lengua_materna', valor)}
          error={errors.lengua_materna}
          placeholder="ej. Quechua, Castellano"
        />
        <LenguaSelect
          label="Segunda lengua"
          value={form.segunda_lengua}
          onChange={(valor) => set('segunda_lengua', valor)}
          error={errors.segunda_lengua}
        />
        <Select
          label="Autoidentificación étnica"
          options={etnia}
          value={form.autoidentificacion_etnica}
          onChange={(event) => set('autoidentificacion_etnica', event.target.value)}
        />
        <Select
          label="¿Tiene discapacidad?"
          options={siNo}
          value={form.tiene_discapacidad}
          onChange={(event) => set('tiene_discapacidad', event.target.value)}
        />
        {form.tiene_discapacidad === '1' && (
          <>
            <Input
              label="Tipo de discapacidad"
              value={form.tipo_discapacidad}
              onChange={(event) => set('tipo_discapacidad', event.target.value)}
              error={errors.tipo_discapacidad}
              maxLength={60}
              required
            />
            <Input
              label="Grado de discapacidad"
              value={form.grado_discapacidad}
              onChange={(event) => set('grado_discapacidad', event.target.value)}
              maxLength={60}
            />
            <Select
              label="¿Tiene certificado de discapacidad?"
              options={siNo}
              value={form.certificado_discapacidad}
              onChange={(event) => set('certificado_discapacidad', event.target.value)}
            />
            {form.certificado_discapacidad === '1' && (
              <Input
                label="Código del certificado"
                value={form.codigo_certificado}
                onChange={(event) => set('codigo_certificado', event.target.value)}
                error={errors.codigo_certificado}
                maxLength={50}
                required
              />
            )}
          </>
        )}
        {form.tiene_discapacidad !== '1' && (
          <Select
            label="¿Tiene certificado de discapacidad?"
            options={siNo}
            value={form.certificado_discapacidad}
            onChange={(event) => set('certificado_discapacidad', event.target.value)}
          />
        )}
      </div>
    </section>
  )
}
