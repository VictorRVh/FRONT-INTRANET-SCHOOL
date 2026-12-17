import { Check, Printer, WarningCircle } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import type { SolicitudResumen } from '@/features/shared/api'
import { tipoDocumento } from '../options'
import type { StepProps } from '../types'

interface Props extends StepProps {
  estadoDni: 'inicial' | 'consultando' | 'libre' | 'bloqueado'
  solicitud: SolicitudResumen | null
  onBuscar: () => void
  onReiniciarDni: () => void
  onConsentimiento: () => void
}

/** Paso 1: el DNI es el pivote — bloquea preregistros duplicados. */
export function StepVerificacion({
  form,
  set,
  errors,
  estadoDni,
  solicitud,
  onBuscar,
  onReiniciarDni,
  onConsentimiento,
}: Props) {
  function cambiarDni(valor: string) {
    const limpio =
      form.tipo_documento === 'DNI' ? valor.replace(/\D/g, '').slice(0, 8) : valor.slice(0, 15)
    set('dni', limpio)
  }

  return (
    <section>
      <div className="flex flex-wrap items-baseline gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Verificación del estudiante</h2>
        <p className="text-sm text-gray-600">
          Busca el DNI para confirmar que aún no existe una preinscripción.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Select
          label="Tipo de documento"
          options={tipoDocumento}
          value={form.tipo_documento}
          onChange={(event) => set('tipo_documento', event.target.value)}
          error={errors.tipo_documento}
          required
        />
        <Input
          label="DNI del estudiante"
          value={form.dni}
          onChange={(event) => cambiarDni(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') onBuscar()
          }}
          error={errors.dni}
          maxLength={15}
          inputMode="numeric"
          placeholder={form.tipo_documento === 'DNI' ? '12345678' : 'Número de documento'}
          required
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button onClick={onBuscar} loading={estadoDni === 'consultando'}>
          Buscar DNI
        </Button>
        {estadoDni === 'libre' && (
          <span className="flex items-center gap-2 text-sm text-gray-900">
            <Check size={16} weight="bold" />
            DNI disponible para preinscribir.
          </span>
        )}
      </div>

      {estadoDni === 'bloqueado' && (
        <div className="mt-6 rounded-3xl border border-gray-300 bg-gray-50 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-gray-900">
            <WarningCircle size={16} className="shrink-0" />
            Ya existe una preinscripción con este DNI
          </p>
          {solicitud && (
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-gray-600">Código</dt>
                <dd className="text-gray-900">{solicitud.codigo_solicitud}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-600">Estado</dt>
                <dd className="text-gray-900">{solicitud.estado_nombre}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-600">Fecha</dt>
                <dd className="text-gray-900">
                  {solicitud.fecha_solicitud.split('-').reverse().join('/')}
                </dd>
              </div>
            </dl>
          )}
          <p className="mt-3 text-xs text-gray-600">
            Si necesitas corregir un dato, contacta con la institución.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={onConsentimiento}>
              <Printer size={16} weight="bold" />
              Imprimir consentimiento
            </Button>
            <Button variant="secondary" size="sm" onClick={onReiniciarDni}>
              Verificar otro DNI
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}

