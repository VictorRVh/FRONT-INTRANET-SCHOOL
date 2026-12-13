import { Plus, Trash } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { conQuienVive, parentesco } from '../options'
import type { ContactoEmergencia, StepProps } from '../types'

const MAX_CONTACTOS = 4

/** Sección H: composición del hogar y contactos de emergencia. */
export function StepFamiliar({ form, set, errors }: StepProps) {
  function actualizarContacto(indice: number, campo: keyof ContactoEmergencia, valor: string) {
    const contactos = form.contactos_emergencia.map((contacto, i) =>
      i === indice
        ? { ...contacto, [campo]: campo === 'parentesco' ? valor : valor.toUpperCase() }
        : contacto,
    )
    set('contactos_emergencia', contactos)
  }

  function agregarContacto() {
    if (form.contactos_emergencia.length >= MAX_CONTACTOS) return
    set('contactos_emergencia', [
      ...form.contactos_emergencia,
      { nombre: '', celular: '', parentesco: '' },
    ])
  }

  function quitarContacto(indice: number) {
    set(
      'contactos_emergencia',
      form.contactos_emergencia.filter((_, i) => i !== indice),
    )
  }

  return (
    <section>
      <div className="flex flex-wrap items-baseline gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Información familiar</h2>
        <p className="text-sm text-gray-600">Sección H: composición del hogar y contactos.</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Select
          label="¿Con quién vive?"
          options={conQuienVive}
          value={form.con_quien_vive}
          onChange={(event) => set('con_quien_vive', event.target.value)}
        />
        <Input
          label="Número de hermanos"
          type="number"
          min={0}
          max={30}
          value={form.numero_hermanos}
          onChange={(event) => set('numero_hermanos', event.target.value.slice(0, 2))}
          error={errors.numero_hermanos}
        />
      </div>

      <div className="mt-8 flex flex-wrap items-baseline gap-4">
        <h3 className="text-base font-semibold text-gray-900">Contactos de emergencia</h3>
        <p className="text-sm text-gray-600">Hasta 4.</p>
      </div>

      <div className="mt-4 grid gap-4">
        {form.contactos_emergencia.map((contacto, indice) => (
          <div
            key={indice}
            className="grid gap-4 rounded-[12px] border border-gray-200 p-4 sm:grid-cols-3"
          >
            <Input
              label="Nombre"
              value={contacto.nombre}
              onChange={(event) => actualizarContacto(indice, 'nombre', event.target.value)}
              maxLength={100}
              error={errors[`contactos_emergencia.${indice}.nombre`]}
            />
            <Input
              label="Número de celular"
              value={contacto.celular}
              onChange={(event) =>
                actualizarContacto(indice, 'celular', event.target.value.replace(/[^\d+]/g, ''))
              }
              maxLength={20}
              inputMode="tel"
              error={errors[`contactos_emergencia.${indice}.celular`]}
            />
            <Select
              label="Parentesco"
              options={parentesco}
              value={contacto.parentesco}
              onChange={(event) => actualizarContacto(indice, 'parentesco', event.target.value)}
              error={errors[`contactos_emergencia.${indice}.parentesco`]}
            />
            {form.contactos_emergencia.length > 1 && (
              <div className="sm:col-span-3">
                <Button variant="ghost" size="sm" onClick={() => quitarContacto(indice)}>
                  <Trash size={14} /> Quitar contacto
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {form.contactos_emergencia.length < MAX_CONTACTOS && (
        <Button variant="secondary" className="mt-4" onClick={agregarContacto}>
          <Plus size={16} /> Agregar contacto
        </Button>
      )}
    </section>
  )
}
