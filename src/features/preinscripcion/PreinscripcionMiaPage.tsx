import { useState } from 'react'
import { Plus } from '@phosphor-icons/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { apiErrorMessage, http } from '@/lib/http'
import type { Envelope } from '@/lib/types'
import { formatDate } from '@/lib/format'

interface Ficha {
  id: number
  nombres: string | null
  apellidos: string | null
  dni: string | null
  fecha_nacimiento: string | null
  sexo: string | null
  direccion: string | null
  telefono: string | null
  situacion_economica: string | null
  estado: number
  estado_nombre: string
  consentimiento: boolean
  fecha_envio: string | null
  motivo_rechazo: string | null
  estudiante?: { codigo?: string | null } | null
}

const ESTADO_TONO: Record<number, 'neutral' | 'solid'> = { 0: 'neutral', 1: 'solid', 2: 'solid', 3: 'neutral' }

const VACIA: Omit<Ficha, 'id' | 'estado' | 'estado_nombre' | 'consentimiento'> = {
  nombres: null,
  apellidos: null,
  dni: null,
  fecha_nacimiento: null,
  sexo: null,
  direccion: null,
  telefono: null,
  situacion_economica: null,
  fecha_envio: null,
  motivo_rechazo: null,
}

type FormState = {
  nombres: string
  apellidos: string
  dni: string
  fecha_nacimiento: string
  sexo: string
  direccion: string
  telefono: string
  situacion_economica: string
}

function fromFicha(ficha: Ficha | typeof VACIA): FormState {
  return {
    nombres: ficha.nombres ?? '',
    apellidos: ficha.apellidos ?? '',
    dni: ficha.dni ?? '',
    fecha_nacimiento: ficha.fecha_nacimiento ?? '',
    sexo: ficha.sexo ?? '',
    direccion: ficha.direccion ?? '',
    telefono: ficha.telefono ?? '',
    situacion_economica: ficha.situacion_economica ?? '',
  }
}

export function PreinscripcionMiaPage() {
  const permisos = useMenuPermissions('/preinscripcion-mia')
  const queryClient = useQueryClient()

  const [editando, setEditando] = useState<Ficha | null>(null)
  const [viendo, setViendo] = useState<Ficha | null>(null)
  const [form, setForm] = useState<FormState>(fromFicha(VACIA))
  const [consentimiento, setConsentimiento] = useState(false)
  const [error, setError] = useState('')
  const [confirmaNuevo, setConfirmaNuevo] = useState(false)

  const ver = permisos?.ver ?? false
  const puedeCrear = permisos?.crear ?? false
  const puedeEditar = permisos?.editar ?? false

  const query = useQuery({
    queryKey: ['preinscripcion', 'mias'],
    queryFn: async () => {
      const { data } = await http.post<Envelope<Ficha[]>>('/preinscripcion/mias', {})
      return data.data
    },
    enabled: ver,
  })

  const invalidar = () => {
    void queryClient.invalidateQueries({ queryKey: ['preinscripcion', 'mias'] })
    void queryClient.invalidateQueries({ queryKey: ['preinscripcion'] })
  }

  const guardarMutation = useMutation({
    mutationFn: (payload: FormState) =>
      http.post('/preinscripcion/mias-update', { id: editando?.id, ...payload }),
    onSuccess: () => {
      invalidar()
      setEditando(null)
      setError('')
    },
    onError: (err) => setError(apiErrorMessage(err)),
  })

  const enviarMutation = useMutation({
    mutationFn: (payload: FormState) =>
      http.post('/preinscripcion/enviar', {
        id: editando?.id,
        ...payload,
        consentimiento: true,
      }),
    onSuccess: () => {
      invalidar()
      setEditando(null)
      setConsentimiento(false)
      setError('')
    },
    onError: (err) => setError(apiErrorMessage(err)),
  })

  const nuevoMutation = useMutation({
    mutationFn: () => http.post('/preinscripcion/mias-store', {}),
    onSuccess: async () => {
      invalidar()
      setConfirmaNuevo(false)
      const { data } = await http.post<Envelope<Ficha[]>>('/preinscripcion/mias', {})
      const reciente = data.data[0]
      if (reciente) abrirFicha(reciente)
    },
    onError: (err) => setError(apiErrorMessage(err)),
  })

  function abrirFicha(ficha: Ficha) {
    setForm(fromFicha(ficha))
    setConsentimiento(false)
    setError('')
    if (Number(ficha.estado) === 1 || Number(ficha.estado) === 2) {
      setViendo(ficha)
      setEditando(null)
    } else {
      setEditando(ficha)
      setViendo(null)
    }
  }

  function enviar() {
    setError('')
    if (!form.nombres.trim() || !form.apellidos.trim() || !form.dni.trim()) {
      setError('Complete nombres, apellidos y DNI del hijo antes de enviar.')
      return
    }
    if (!consentimiento) {
      setError('Debe aceptar el consentimiento para enviar el preregistro.')
      return
    }
    enviarMutation.mutate(form)
  }

  if (!ver) return <ForbiddenPage />

  const columnas: DataTableColumn<Ficha>[] = [
    {
      key: 'hijo',
      label: 'Hijo',
      render: (row) => (
        <span className="font-medium text-zinc-900">
          {`${row.nombres ?? ''} ${row.apellidos ?? ''}`.trim() || '— Sin datos —'}
        </span>
      ),
    },
    { key: 'dni', label: 'DNI', render: (row) => <span>{row.dni ?? '—'}</span> },
    {
      key: 'estado',
      label: 'Estado',
      render: (row) => <Badge tone={ESTADO_TONO[row.estado] ?? 'neutral'}>{row.estado_nombre}</Badge>,
    },
    {
      key: 'codigo',
      label: 'Código estudiante',
      render: (row) => <span>{row.estudiante?.codigo ?? '—'}</span>,
    },
    {
      key: 'acciones',
      label: '',
      render: (row) =>
        Number(row.estado) === 1 || Number(row.estado) === 2 ? (
          <Button variant="secondary" onClick={() => setViendo(row)}>
            Ver
          </Button>
        ) : (
          <Button onClick={() => abrirFicha(row)}>
            {Number(row.estado) === 3 ? 'Corregir y enviar' : 'Completar ficha'}
          </Button>
        ),
    },
  ]

  return (
    <div className="grid gap-4">
      <PageHeader
        title="Mis Preinscripciones"
        action={
          puedeCrear && (
            <Button onClick={() => setConfirmaNuevo(true)}>
              <Plus size={16} weight="bold" />
              Nuevo hijo
            </Button>
          )
        }
      />

      {(error || nuevoMutation.error) && (
        <p className="rounded-xl border border-black/10 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-700">
          {error || apiErrorMessage(nuevoMutation.error)}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
        {query.isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Spinner />
          </div>
        ) : query.isError ? (
          <p className="py-6 text-center text-sm text-zinc-500">
            {apiErrorMessage(query.error)}
          </p>
        ) : (query.data?.length ?? 0) === 0 ? (
          <EmptyState
            title="Sin preregistros"
            description="Aún no tiene hijos registrados. Use “Nuevo hijo” para empezar."
          />
        ) : (
          <DataTable columns={columnas} rows={query.data ?? []} rowKey={(row) => row.id} />
        )}
      </div>

      {editando && (
        <Modal
          open
          title={`Ficha de preregistro${editando.id ? ` — ${form.nombres} ${form.apellidos}`.trim() : ''}`}
          onClose={() => setEditando(null)}
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setEditando(null)}
                disabled={guardarMutation.isPending || enviarMutation.isPending}
              >
                Cancelar
              </Button>
              {puedeEditar && (
                <Button
                  variant="secondary"
                  onClick={() => guardarMutation.mutate(form)}
                  loading={guardarMutation.isPending}
                >
                  Guardar borrador
                </Button>
              )}
              <Button onClick={enviar} loading={enviarMutation.isPending}>
                Enviar con consentimiento
              </Button>
            </>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="col-span-full">
              {error && (
                <p className="rounded-xl border border-black/10 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-700">
                  {error}
                </p>
              )}
            </div>
            <Input
              label="Nombres del hijo"
              value={form.nombres}
              onChange={(event) => setForm({ ...form, nombres: event.target.value })}
              required
              maxLength={100}
            />
            <Input
              label="Apellidos del hijo"
              value={form.apellidos}
              onChange={(event) => setForm({ ...form, apellidos: event.target.value })}
              required
              maxLength={100}
            />
            <Input
              label="DNI del hijo"
              value={form.dni}
              onChange={(event) =>
                setForm({ ...form, dni: event.target.value.replace(/\D/g, '').slice(0, 20) })
              }
              required
              inputMode="numeric"
              maxLength={20}
            />
            <Input
              label="Fecha de nacimiento"
              type="date"
              value={form.fecha_nacimiento}
              onChange={(event) => setForm({ ...form, fecha_nacimiento: event.target.value })}
            />
            <Select
              label="Sexo"
              options={[
                { value: '', label: '— Ninguno —' },
                { value: 'Femenino', label: 'Femenino' },
                { value: 'Masculino', label: 'Masculino' },
              ]}
              value={form.sexo}
              onChange={(event) => setForm({ ...form, sexo: event.target.value })}
            />
            <Input
              label="Teléfono"
              value={form.telefono}
              onChange={(event) => setForm({ ...form, telefono: event.target.value })}
              maxLength={20}
            />
            <div className="sm:col-span-2">
              <Input
                label="Dirección"
                value={form.direccion}
                onChange={(event) => setForm({ ...form, direccion: event.target.value })}
                maxLength={150}
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="situacion-economica"
                className="text-xs font-medium text-zinc-600"
              >
                Ficha socioeconómica
              </label>
              <textarea
                id="situacion-economica"
                value={form.situacion_economica}
                onChange={(event) => setForm({ ...form, situacion_economica: event.target.value })}
                rows={4}
                placeholder="Ocupación, ingresos aproximados, situación familiar…"
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-2 focus:outline-offset-1 focus:outline-zinc-400"
              />
            </div>
            <div className="sm:col-span-2">
              <Checkbox
                label="Acepto el consentimiento para el tratamiento de los datos de mi hijo y el envío del preregistro a la institución."
                checked={consentimiento}
                onChange={(event) => setConsentimiento(event.target.checked)}
              />
            </div>
          </div>
        </Modal>
      )}

      {viendo && (
        <Modal
          open
          title={`Preregistro — ${viendo.nombres ?? ''} ${viendo.apellidos ?? ''}`.trim()}
          onClose={() => setViendo(null)}
          footer={
            <Button variant="secondary" onClick={() => setViendo(null)}>
              Cerrar
            </Button>
          }
        >
          <dl className="grid gap-2 text-sm">
            <Detalle label="Estado" value={viendo.estado_nombre} />
            <Detalle label="DNI" value={viendo.dni} />
            <Detalle label="Fecha de nacimiento" value={viendo.fecha_nacimiento ? formatDate(viendo.fecha_nacimiento) : '—'} />
            <Detalle label="Sexo" value={viendo.sexo} />
            <Detalle label="Dirección" value={viendo.direccion} />
            <Detalle label="Teléfono" value={viendo.telefono} />
            <Detalle label="Ficha socioeconómica" value={viendo.situacion_economica} />
            <Detalle label="Enviada" value={viendo.fecha_envio ? formatDate(viendo.fecha_envio) : '—'} />
            {Number(viendo.estado) === 2 && (
              <Detalle label="Código de estudiante" value={viendo.estudiante?.codigo ?? '—'} />
            )}
            {Number(viendo.estado) === 3 && (
              <Detalle label="Motivo de rechazo" value={viendo.motivo_rechazo} />
            )}
          </dl>
          {Number(viendo.estado) === 1 && (
            <p className="mt-3 rounded-xl border border-black/10 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-700">
              Esperando la respuesta de la institución. Acuda a la secretaría con su voucher.
            </p>
          )}
          {Number(viendo.estado) === 3 && (
            <p className="mt-3 text-sm text-zinc-700">
              Corrija la ficha desde la lista para volver a enviarla.
            </p>
          )}
        </Modal>
      )}

      <ConfirmDialog
        open={confirmaNuevo}
        title="Nuevo hijo"
        message="Se creará un nuevo preregistro en su cuenta. Podrá completar su ficha enseguida. ¿Continuar?"
        confirmLabel="Crear"
        loading={nuevoMutation.isPending}
        error={nuevoMutation.error ? apiErrorMessage(nuevoMutation.error) : undefined}
        onConfirm={() => nuevoMutation.mutate()}
        onCancel={() => setConfirmaNuevo(false)}
      />
    </div>
  )
}

function Detalle({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-black/5 py-2 first:border-t-0 first:pt-0">
      <dt className="shrink-0 text-zinc-500">{label}</dt>
      <dd className="text-right text-zinc-900">{value?.trim() ? value : '—'}</dd>
    </div>
  )
}
