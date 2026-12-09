import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { FormError } from '@/features/shared/FormError'
import { fieldErrors } from '@/lib/http'
import { storeOne, updateOne } from '../shared/api'
import { useSelectOptions } from './useSelectOptions'
import type { CrudConfig, FieldConfig } from './types'

interface CrudFormModalProps {
  config: CrudConfig
  record: Record<string, unknown> | null
  onClose: () => void
}

type FormValues = Record<string, string | boolean>

function initialValue(field: FieldConfig, record: Record<string, unknown> | null): string | boolean {
  if (field.type === 'checkbox') {
    if (record && record[field.name] !== undefined && record[field.name] !== null) {
      return Boolean(record[field.name])
    }
    return Boolean(field.defaultValue)
  }
  const raw = record?.[field.name]
  if (raw !== undefined && raw !== null && raw !== '') return String(raw)
  if (field.defaultValue !== undefined && field.defaultValue !== null) return String(field.defaultValue)
  return ''
}

function buildPayload(config: CrudConfig, values: FormValues): Record<string, unknown> {
  const payload: Record<string, unknown> = {}
  const fixed = config.fixedFields ?? {}
  for (const field of config.fields) {
    if (field.hideInForm || field.virtual || field.name in fixed) continue
    const value = values[field.name]
    if (field.type === 'checkbox') {
      payload[field.name] = Boolean(value)
      continue
    }
    const text = String(value ?? '').trim()
    if (text === '') {
      payload[field.name] = null
      continue
    }
    if (field.type === 'number' || field.source) {
      payload[field.name] = Number(text)
      continue
    }
    payload[field.name] = text
  }
  return { ...payload, ...fixed }
}

export function CrudFormModal({ config, record, onClose }: CrudFormModalProps) {
  const queryClient = useQueryClient()
  const { options: sourceOptions, loading: sourcesLoading, error: sourcesError } = useSelectOptions(config.selectSources)

  const [values, setValues] = useState<FormValues>(() => {
    const initial: FormValues = {}
    for (const field of config.fields) {
      initial[field.name] = initialValue(field, record)
    }
    return initial
  })

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      record
        ? updateOne<Record<string, unknown>>(config.resource, { ...payload, id: record.id })
        : storeOne<Record<string, unknown>>(config.resource, payload),
    onSuccess: async (data) => {
      if (!record && config.onCreated) {
        try {
          await config.onCreated(data)
        } catch {
          // El alta principal ya fue exitosa; los derivados son best-effort.
        }
      }
      void queryClient.invalidateQueries({ queryKey: [config.queryKey] })
      if (config.onCreated) {
        void queryClient.invalidateQueries({ queryKey: ['periodo'] })
        void queryClient.invalidateQueries({ queryKey: ['historial-matricula'] })
      }
      onClose()
    },
  })

  const errors = fieldErrors(mutation.error)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.reset()
    const payload = buildPayload(config, values)
    mutation.mutate(config.beforeSubmit ? config.beforeSubmit(payload) : payload)
  }

  function optionsFor(field: FieldConfig) {
    const base = field.source ? (sourceOptions[field.source] ?? []) : (field.options ?? [])
    const control = field.filterBy ? String(values[field.filterBy.formField] ?? '') : ''
    const filtered =
      field.filterBy && control
        ? base.filter(
            (option) => String(option.meta?.[field.filterBy!.field] ?? '') === control,
          )
        : base
    const empty = { value: '', label: field.required ? 'Selecciona…' : '— Ninguno —' }
    return [empty, ...filtered]
  }

  return (
    <Modal
      open
      title={`${record ? 'Editar' : 'Nuevo'} — ${config.singular ?? config.title}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button type="submit" form="crud-form" loading={mutation.isPending}>
            Guardar
          </Button>
        </>
      }
    >
      <form id="crud-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div className="col-span-full">
          <FormError error={mutation.error} />
          {sourcesError ? (
            <p className="text-xs text-zinc-700">No se pudieron cargar algunas opciones.</p>
          ) : null}
        </div>

        {config.fields.map((field) => {
          if (field.hideInForm || field.name in (config.fixedFields ?? {})) return null

          if (field.type === 'checkbox') {
            return (
              <div key={field.name} className="col-span-full">
                <Checkbox
                  label={field.label}
                  checked={Boolean(values[field.name])}
                  onChange={(event) =>
                    setValues((prev) => ({ ...prev, [field.name]: event.target.checked }))
                  }
                />
                {errors[field.name] && <p className="mt-1 text-xs text-zinc-700">{errors[field.name]}</p>}
              </div>
            )
          }

          if (field.type === 'textarea') {
            return (
              <div key={field.name} className="col-span-full">
                <TextareaField
                  field={field}
                  value={String(values[field.name] ?? '')}
                  error={errors[field.name]}
                  onChange={(value) => setValues((prev) => ({ ...prev, [field.name]: value }))}
                />
              </div>
            )
          }

          if (field.type === 'select') {
            return (
              <div key={field.name}>
                <Select
                  label={field.label}
                  options={optionsFor(field)}
                  value={String(values[field.name] ?? '')}
                  onChange={(event) => {
                    const value = event.target.value
                    setValues((prev) => {
                      const next = { ...prev, [field.name]: value }
                      for (const candidate of config.fields) {
                        if (candidate.filterBy?.formField === field.name) next[candidate.name] = ''
                      }
                      return next
                    })
                  }}
                  error={errors[field.name]}
                  required={field.required}
                  disabled={field.source !== undefined && sourcesLoading}
                />
              </div>
            )
          }

          const esDni = field.name === 'dni' || field.name.endsWith('_dni')
          return (
            <div key={field.name}>
              <Input
                label={field.label}
                type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'datetime' ? 'datetime-local' : 'text'}
                step={field.type === 'number' ? 'any' : undefined}
                value={String(values[field.name] ?? '')}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    [field.name]: esDni
                      ? event.target.value.replace(/\D/g, '').slice(0, field.maxLength ?? 20)
                      : event.target.value,
                  }))
                }
                error={errors[field.name]}
                required={field.required}
                inputMode={esDni ? 'numeric' : undefined}
                maxLength={esDni ? Math.min(field.maxLength ?? 20, 20) : field.maxLength}
                min={field.min}
                max={field.max}
                placeholder={field.placeholder}
              />
            </div>
          )
        })}
      </form>
    </Modal>
  )
}

interface TextareaFieldProps {
  field: FieldConfig
  value: string
  error?: string
  onChange: (value: string) => void
}

function TextareaField({ field, value, error, onChange }: TextareaFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`field-${field.name}`} className="text-sm font-medium text-zinc-700">
        {field.label}
      </label>
      <textarea
        id={`field-${field.name}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={field.required}
        maxLength={field.maxLength}
        placeholder={field.placeholder}
        rows={3}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-2 focus:outline-offset-1 ${
          error ? 'border-zinc-900/40 focus:outline-zinc-900' : 'border-black/10 focus:outline-zinc-400'
        }`}
      />
      {error && <p className="text-xs text-zinc-700">{error}</p>}
    </div>
  )
}
