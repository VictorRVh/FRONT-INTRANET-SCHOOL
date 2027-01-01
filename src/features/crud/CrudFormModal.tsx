import { Fragment, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, UploadSimple } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { UbigeoSelect } from '@/components/forms/UbigeoSelect'
import { FormError } from '@/features/shared/FormError'
import { apiErrorMessage, assetUrl, fieldErrors, http } from '@/lib/http'
import type { Envelope } from '@/lib/types'
import { storeOne, updateOne } from '../shared/api'
import { useSelectOptions } from './useSelectOptions'
import type { CrudConfig, FieldConfig } from './types'
import { useFeedbackStore } from '@/stores/feedback'

interface CrudFormModalProps {
  config: CrudConfig
  record: Record<string, unknown> | null
  onClose: () => void
}

interface RepeatableItemValue {
  /** Texto principal de la fila (ej. nombre del curso). */
  valor: string
  /** Valores adicionales por nombre (ej. horas_semanales). */
  extras: Record<string, string>
}

type FormValue = string | boolean | string[] | RepeatableItemValue[]
type FormValues = Record<string, FormValue>

/** Claves por defecto del selector ubigeo (nombres, igual que en preinscripción). */
const UBIGEO_PARTES = ['departamento', 'provincia', 'distrito']

function partesDe(field: FieldConfig): string[] {
  return field.parts ?? UBIGEO_PARTES
}

function initialValue(field: FieldConfig, record: Record<string, unknown> | null): FormValue {
  if (field.type === 'ubigeo') {
    return partesDe(field).map((parte) => {
      const raw = record?.[parte]
      return raw === null || raw === undefined ? '' : String(raw)
    })
  }
  if (field.type === 'repeatable') {
    const raw = record?.[field.name]
    if (!Array.isArray(raw)) return []
    const nf = field.numberField
    return raw.map((item): RepeatableItemValue => {
      const extras: Record<string, string> = {}
      if (item !== null && typeof item === 'object') {
        const obj = item as Record<string, unknown>
        if (nf) {
          const numero = obj[nf.name]
          extras[nf.name] =
            numero !== undefined && numero !== null && numero !== ''
              ? String(numero)
              : String(nf.defaultValue ?? 0)
        }
        return { valor: String(obj.nombre ?? obj.valor ?? ''), extras }
      }
      if (nf) extras[nf.name] = String(nf.defaultValue ?? 0)
      return { valor: String(item ?? ''), extras }
    })
  }
  if (field.type === 'checkbox') {
    if (record && record[field.name] !== undefined && record[field.name] !== null) {
      return Boolean(record[field.name])
    }
    return Boolean(field.defaultValue)
  }
  const raw = record?.[field.name]
  if (raw !== undefined && raw !== null && raw !== '') {
    // Los selects de estado usan los valores "1" (activo) y "0" (inactivo).
    if (field.type === 'select' && typeof raw === 'boolean') return raw ? '1' : '0'
    return String(raw)
  }
  if (field.defaultValue !== undefined && field.defaultValue !== null) {
    if (field.type === 'select' && typeof field.defaultValue === 'boolean') {
      return field.defaultValue ? '1' : '0'
    }
    return String(field.defaultValue)
  }
  return ''
}

function esCampoVisible(field: FieldConfig, values: FormValues): boolean {
  if (!field.visibleWhen) return true
  const actual = values[field.visibleWhen.field]
  const esperado = field.visibleWhen.equals
  return typeof esperado === 'boolean'
    ? Boolean(actual) === esperado
    : String(actual ?? '') === String(esperado)
}

function buildPayload(config: CrudConfig, values: FormValues): Record<string, unknown> {
  const payload: Record<string, unknown> = {}
  const fixed = config.fixedFields ?? {}
  for (const field of config.fields) {
    if (field.hideInForm || field.virtual || field.name in fixed) continue
    if (!esCampoVisible(field, values)) continue
    const value = values[field.name]
    if (field.type === 'ubigeo') {
      const valores = Array.isArray(value) ? (value as string[]) : []
      partesDe(field).forEach((parte, indice) => {
        payload[parte] = valores[indice]?.trim() || null
      })
      continue
    }
    if (field.type === 'checkbox') {
      payload[field.name] = Boolean(value)
      continue
    }
    if (field.type === 'repeatable') {
      const items = Array.isArray(value) ? (value as RepeatableItemValue[]) : []
      if (field.numberField) {
        const nf = field.numberField
        payload[field.name] = items
          .map((item) => {
            const nombre = String(item?.valor ?? '').trim()
            const numeroTexto = String(item?.extras?.[nf.name] ?? '').trim()
            const numero = numeroTexto === '' ? (nf.defaultValue ?? 0) : Number(numeroTexto)
            return { nombre, [nf.name]: Number.isFinite(numero) ? numero : 0 }
          })
          .filter((item) => item.nombre !== '')
        continue
      }
      const limpios = items.map((item) => String(item?.valor ?? '').trim()).filter(Boolean)
      payload[field.name] = limpios.length > 0 ? limpios : null
      continue
    }
    const text = String(value ?? '').trim()
    if (text === '') {
      payload[field.name] = null
      continue
    }
    if (field.type === 'number') {
      payload[field.name] = Number(text)
      continue
    }
    if (field.source) {
      const source = config.selectSources?.[field.source]
      const usaValorTexto =
        source?.valueType === 'string' ||
        (Boolean(source?.valueField) && source?.valueType !== 'number')
      payload[field.name] = usaValorTexto ? text : Number(text)
      continue
    }
    payload[field.name] = text
  }
  return { ...payload, ...fixed }
}

export function CrudFormModal({ config, record, onClose }: CrudFormModalProps) {
  const queryClient = useQueryClient()
  const showFeedback = useFeedbackStore((state) => state.show)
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
      showFeedback('success', record ? 'Cambios guardados.' : 'Registro creado.')
      onClose()
    },
  })

  const errors = fieldErrors(mutation.error)
  const payloadPreview = buildPayload(config, values)
  const validationError = config.validate ? config.validate(payloadPreview) : null

  const visibles = config.fields.filter(
    (field) =>
      !field.hideInForm &&
      !(field.name in (config.fixedFields ?? {})) &&
      esCampoVisible(field, values),
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.reset()
    if (validationError) return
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
      size={config.modalSize ?? 'md'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="crud-form"
            loading={mutation.isPending}
            disabled={Boolean(validationError)}
          >
            Guardar
          </Button>
        </>
      }
    >
      <form
        id="crud-form"
        onSubmit={handleSubmit}
        className={`grid gap-3 ${config.formColumns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}
      >
        <div className="col-span-full">
          <FormError error={mutation.error} />
          {sourcesError ? (
            <p className="text-xs text-gray-700">No se pudieron cargar algunas opciones.</p>
          ) : null}
        </div>

        {visibles.map((field, index) => {
          const encabezado =
            field.section && field.section !== visibles[index - 1]?.section ? (
              <h3 className="col-span-full mt-4 border-t border-line pt-4 text-xs font-semibold uppercase tracking-wide text-gray-600">
                {field.section}
              </h3>
            ) : null

          if (field.type === 'checkbox') {
            return (
              <Fragment key={field.name}>
                {encabezado}
                <div className={field.fullWidth ? 'col-span-full' : undefined}>
                  <Checkbox
                    label={field.label}
                    labelClassName={field.fullWidth ? 'text-xs font-medium' : undefined}
                    checked={Boolean(values[field.name])}
                    onChange={(event) =>
                      setValues((prev) => ({ ...prev, [field.name]: event.target.checked }))
                    }
                  />
                  {errors[field.name] && <p className="mt-2 text-xs text-gray-700">{errors[field.name]}</p>}
                </div>
              </Fragment>
            )
          }

          if (field.type === 'textarea') {
            return (
              <Fragment key={field.name}>
                {encabezado}
                <div className="col-span-full">
                  <TextareaField
                    field={field}
                    value={String(values[field.name] ?? '')}
                    error={errors[field.name]}
                    onChange={(value) => setValues((prev) => ({ ...prev, [field.name]: value }))}
                  />
                </div>
              </Fragment>
            )
          }

          if (field.type === 'repeatable') {
            const items = (Array.isArray(values[field.name]) ? values[field.name] : []) as RepeatableItemValue[]
            const nf = field.numberField
            const resumen = field.summary ? field.summary(payloadPreview) : null
            return (
              <div key={field.name} className="col-span-full">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-gray-700">{field.label}</span>
                  {items.length === 0 ? (
                    <p className="text-xs text-gray-600">
                      Sin elementos. Usa «{field.addLabel ?? 'Agregar'}» para añadir.
                    </p>
                  ) : (
                    <>
                      {nf && (
                        <div className="flex items-center gap-2" aria-hidden="true">
                          <span className="flex-1 text-xs text-gray-600">Curso</span>
                          <span className="w-36 shrink-0 text-xs text-gray-600">{nf.label}</span>
                          <Button variant="ghost" size="sm" className="invisible" tabIndex={-1}>
                            Quitar
                          </Button>
                        </div>
                      )}
                      {items.map((item, index) => (
                        <div key={`${field.name}-${index}`} className="flex items-start gap-2">
                          <div className="flex-1">
                            <Input
                              label={`${field.label} ${index + 1}`}
                              labelHidden
                              value={item.valor}
                              placeholder={field.placeholder}
                              maxLength={field.maxLength}
                              onChange={(event) => {
                                const next = [...items]
                                next[index] = { ...next[index], valor: event.target.value }
                                setValues((prev) => ({ ...prev, [field.name]: next }))
                              }}
                            />
                          </div>
                          {nf && (
                            <div className="w-36 shrink-0">
                              <Input
                                label={nf.label}
                                labelHidden
                                type="number"
                                min={nf.min ?? 0}
                                max={nf.max}
                                step={nf.step ?? 1}
                                inputMode="numeric"
                                placeholder={nf.placeholder ?? nf.label}
                                title={nf.label}
                                value={item.extras?.[nf.name] ?? ''}
                                onChange={(event) => {
                                  const next = [...items]
                                  next[index] = {
                                    ...next[index],
                                    extras: { ...next[index].extras, [nf.name]: event.target.value },
                                  }
                                  setValues((prev) => ({ ...prev, [field.name]: next }))
                                }}
                              />
                            </div>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const next = items.filter((_, position) => position !== index)
                              setValues((prev) => ({ ...prev, [field.name]: next }))
                            }}
                          >
                            Quitar
                          </Button>
                        </div>
                      ))}
                    </>
                  )}
                  {resumen && <p className="text-xs text-gray-600 tabular-nums">{resumen}</p>}
                  {nf && validationError && (
                    <p
                      className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-xs text-gray-800"
                      role="alert"
                    >
                      {validationError}
                    </p>
                  )}
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setValues((prev) => ({
                          ...prev,
                          [field.name]: [
                            ...items,
                            { valor: '', extras: nf ? { [nf.name]: String(nf.defaultValue ?? 0) } : {} },
                          ],
                        }))
                      }
                    >
                      <Plus size={14} weight="bold" /> {field.addLabel ?? 'Agregar'}
                    </Button>
                  </div>
                  {errors[field.name] && (
                    <p className="text-xs text-gray-700">{errors[field.name]}</p>
                  )}
                </div>
              </div>
            )
          }

          if (field.type === 'select') {
            return (
              <Fragment key={field.name}>
                {encabezado}
                <div className={field.fullWidth ? 'col-span-full' : undefined}>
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
              </Fragment>
            )
          }

          if (field.type === 'ubigeo') {
            const partes = partesDe(field)
            const triple = Array.isArray(values[field.name]) ? (values[field.name] as string[]) : []
            return (
              <Fragment key={field.name}>
                {encabezado}
                <UbigeoSelect
                  departamento={triple[0] ?? ''}
                  provincia={triple[1] ?? ''}
                  distrito={triple[2] ?? ''}
                  onChange={(siguiente) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.name]: [
                        siguiente.departamento,
                        siguiente.provincia,
                        siguiente.distrito,
                      ],
                    }))
                  }
                  errores={{
                    departamento: errors[partes[0]],
                    provincia: errors[partes[1]],
                    distrito: errors[partes[2]],
                  }}
                />
              </Fragment>
            )
          }

          if (field.type === 'file') {
            return (
              <Fragment key={field.name}>
                {encabezado}
                <div className="col-span-full">
                  <FileField
                    field={field}
                    value={String(values[field.name] ?? '')}
                    onChange={(value) => setValues((prev) => ({ ...prev, [field.name]: value }))}
                  />
                </div>
              </Fragment>
            )
          }

          const esDni = field.name === 'dni' || field.name.endsWith('_dni')
          return (
            <Fragment key={field.name}>
              {encabezado}
              <div className={field.fullWidth ? 'col-span-full' : undefined}>
                <Input
                  label={field.label}
                  inputKind={field.type === 'number' || esDni ? 'numeric' : 'text'}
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
            </Fragment>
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
    <div className="flex flex-col gap-2">
      <label htmlFor={`field-${field.name}`} className="text-sm font-medium text-gray-700">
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
        className={`w-full rounded-lg border border-gray-500 bg-white px-4 text-sm text-gray-900 placeholder:text-gray-600 focus:outline-2 focus:outline-offset-1 ${
          error ? 'focus:outline-gray-900' : 'focus:outline-gray-500'
        }`}
      />
      {error && <p className="text-xs text-gray-700">{error}</p>}
    </div>
  )
}

interface FileFieldProps {
  field: FieldConfig
  value: string
  onChange: (value: string) => void
}

/**
 * Control de subida: valida tipo y tamaño en cliente, sube el archivo al
 * endpoint configurado y guarda en el formulario la ruta pública devuelta.
 */
function FileField({ field, value, onChange }: FileFieldProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const preview = assetUrl(value)

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError(null)

    const maxSizeKB = field.maxSizeKB ?? 500
    if (field.accept && !field.accept.split(',').some((tipo) => tipo.trim() === file.type)) {
      setError('Formato no permitido.')
      return
    }
    if (file.size > maxSizeKB * 1024) {
      setError(`El archivo supera los ${maxSizeKB} KB.`)
      return
    }
    if (!field.uploadEndpoint) {
      setError('Este campo no tiene endpoint de carga configurado.')
      return
    }

    const body = new FormData()
    body.append(field.uploadKey ?? field.name, file)

    setUploading(true)
    try {
      const { data } = await http.post<Envelope<{ url: string }>>(
        `/${field.uploadEndpoint.replace(/^\//, '')}`,
        body,
      )
      const url = data.data?.url
      if (!url) throw new Error('Sin ruta de archivo')
      onChange(url)
    } catch (uploadError) {
      setError(apiErrorMessage(uploadError, 'No se pudo subir el archivo.'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-gray-700">{field.label}</span>

      <div className="flex items-center gap-4">
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line-soft bg-gray-50">
          {preview ? (
            <img src={preview} alt={field.label} className="size-full object-contain p-1" />
          ) : (
            <UploadSimple size={20} className="text-gray-500" />
          )}
        </div>

        <div className="flex flex-col items-start gap-1">
          <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50">
            <UploadSimple size={16} />
            {uploading ? 'Subiendo…' : preview ? 'Cambiar imagen' : 'Subir imagen'}
            <input
              type="file"
              accept={field.accept}
              className="sr-only"
              disabled={uploading}
              onChange={handleFile}
            />
          </label>
          {preview && (
            <Button
              variant="ghost"
              size="sm"
              disabled={uploading}
              onClick={() => {
                onChange('')
                setError(null)
              }}
            >
              Quitar
            </Button>
          )}
        </div>
      </div>

      {field.hint && <p className="text-xs text-gray-600">{field.hint}</p>}
      {error && <p className="text-xs text-gray-700">{error}</p>}
    </div>
  )
}
