import { Check, Info } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { LenguaSelect } from '@/components/forms/LenguaSelect'
import { UbigeoSelect } from '@/components/forms/UbigeoSelect'
import { etnia, parentesco, sexo, siNo, tipoDocumento } from '../options'
import type { StepProps } from '../types'

interface Props extends StepProps {
  estadoRepDni: 'inicial' | 'consultando' | 'encontrado' | 'libre'
  onBuscarRepDni: () => void
}

/** Sección D: representante legal (contacto del proceso). */
export function StepRepresentante({ form, set, errors, estadoRepDni, onBuscarRepDni }: Props) {
  return (
    <section>
      <div className="flex flex-wrap items-baseline gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Representante legal</h2>
        <p className="text-sm text-gray-600">
          Sección D: la persona responsable del estudiante y principal contacto.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Select
          label="Tipo de documento"
          options={tipoDocumento}
          value={form.rep_tipo_documento}
          onChange={(event) => set('rep_tipo_documento', event.target.value)}
        />
        <Input
          label="DNI del representante"
          value={form.rep_dni}
          onChange={(event) =>
            set(
              'rep_dni',
              form.rep_tipo_documento === 'DNI'
                ? event.target.value.replace(/\D/g, '').slice(0, 8)
                : event.target.value.slice(0, 15),
            )
          }
          onKeyDown={(event) => {
            if (event.key === 'Enter') onBuscarRepDni()
          }}
          error={errors.rep_dni}
          maxLength={15}
          inputMode="numeric"
          placeholder={form.rep_tipo_documento === 'DNI' ? '12345678' : 'Número de documento'}
          required
        />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <Button onClick={onBuscarRepDni} loading={estadoRepDni === 'consultando'}>
            Buscar DNI
          </Button>
          {estadoRepDni === 'encontrado' && (
            <span className="flex items-center gap-1 text-sm text-gray-900">
              <Check size={16} weight="bold" />
              Datos del representante cargados.
            </span>
          )}
          {estadoRepDni === 'libre' && (
            <span className="flex items-center gap-1 text-sm text-gray-600">
              <Info size={16} />
              DNI sin datos guardados; completa los datos.
            </span>
          )}
        </div>
        <Input
          label="Apellido paterno del representante"
          value={form.rep_apellido_paterno}
          onChange={(event) => set('rep_apellido_paterno', event.target.value)}
          error={errors.rep_apellido_paterno}
          maxLength={50}
          required
        />
        <Input
          label="Apellido materno del representante"
          value={form.rep_apellido_materno}
          onChange={(event) => set('rep_apellido_materno', event.target.value)}
          error={errors.rep_apellido_materno}
          maxLength={50}
          required
        />
        <Input
          label="Nombres del representante"
          value={form.rep_nombres}
          onChange={(event) => set('rep_nombres', event.target.value)}
          error={errors.rep_nombres}
          maxLength={100}
          required
        />
        <Select
          label="Sexo"
          options={sexo}
          value={form.rep_sexo}
          onChange={(event) => set('rep_sexo', event.target.value)}
        />
        <Input
          label="Fecha de nacimiento"
          type="date"
          value={form.rep_fecha_nacimiento}
          onChange={(event) => set('rep_fecha_nacimiento', event.target.value)}
        />
        <Select
          label="Parentesco con el estudiante"
          options={parentesco}
          value={form.parentesco}
          onChange={(event) => set('parentesco', event.target.value)}
          error={errors.parentesco}
          required
        />
        <Select
          label="¿Vive con el estudiante?"
          options={siNo}
          value={form.vive_con_estudiante}
          onChange={(event) => set('vive_con_estudiante', event.target.value)}
        />
        <Select
          label="¿Tiene celular?"
          options={siNo}
          value={form.rep_celular}
          onChange={(event) => set('rep_celular', event.target.value)}
        />
        {form.rep_celular === '1' && (
          <Input
            label="Número de celular"
            value={form.rep_numero_celular}
            onChange={(event) =>
              set('rep_numero_celular', event.target.value.replace(/[^\d+]/g, '').slice(0, 20))
            }
            error={errors.rep_numero_celular}
            maxLength={20}
            inputMode="tel"
            placeholder="9XXXXXXXX"
            required
          />
        )}
        <Input
          label="Correo electrónico"
          type="email"
          value={form.rep_email}
          onChange={(event) => set('rep_email', event.target.value)}
          error={errors.rep_email}
          maxLength={100}
          placeholder="correo@ejemplo.com"
        />
        <Input
          label="Dirección del representante"
          value={form.rep_direccion}
          onChange={(event) => set('rep_direccion', event.target.value)}
          maxLength={150}
        />
        <UbigeoSelect
          departamento={form.rep_departamento}
          provincia={form.rep_provincia}
          distrito={form.rep_distrito}
          onChange={(siguiente) => {
            set('rep_departamento', siguiente.departamento)
            set('rep_provincia', siguiente.provincia)
            set('rep_distrito', siguiente.distrito)
          }}
          errores={{
            departamento: errors.rep_departamento,
            provincia: errors.rep_provincia,
            distrito: errors.rep_distrito,
          }}
        />
        <LenguaSelect
          label="Lengua materna"
          value={form.rep_lengua_materna}
          onChange={(valor) => set('rep_lengua_materna', valor)}
          error={errors.rep_lengua_materna}
          placeholder="ej. Quechua, Castellano"
        />
        <LenguaSelect
          label="Segunda lengua"
          value={form.rep_segunda_lengua}
          onChange={(valor) => set('rep_segunda_lengua', valor)}
          error={errors.rep_segunda_lengua}
        />
        <Select
          label="Autoidentificación étnica"
          options={etnia}
          value={form.rep_autoidentificacion_etnica}
          onChange={(event) => set('rep_autoidentificacion_etnica', event.target.value)}
        />
      </div>
    </section>
  )
}
