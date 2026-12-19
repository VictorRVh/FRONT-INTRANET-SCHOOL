import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import type { SelectOption } from '@/components/ui/Select'
import { FormError } from '@/features/shared/FormError'
import { fechaHoy, fetchAll, fetchList, storeOne, updateOne } from '@/features/shared/api'
import { apiErrorMessage, fieldErrors } from '@/lib/http'

interface PagoFormModalProps {
  record: Record<string, unknown> | null
  onClose: () => void
  /** Se ejecuta tras crear un pago (permite abrir su comprobante). */
  onCreated?: (pago: Record<string, unknown>) => void
}

interface EstudianteHit {
  id: number
  nombres: string
  apellidos: string
  dni: string | null
  codigo_estudiante?: string | null
}

interface InstitucionHit {
  id: number
  razon_social?: string | null
  nombre_comercial?: string | null
  activo?: boolean
}

interface ConceptoHit {
  id: number
  nombre: string
  activo?: boolean
}

const MESES: SelectOption[] = [
  { value: '1', label: 'Enero' },
  { value: '2', label: 'Febrero' },
  { value: '3', label: 'Marzo' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Mayo' },
  { value: '6', label: 'Junio' },
  { value: '7', label: 'Julio' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
]

const MEDIOS_PAGO = ['Efectivo', 'Transferencia', 'Yape / Plin', 'Tarjeta', 'Depósito']

function extraerEstudiante(record: Record<string, unknown> | null): EstudianteHit | null {
  const raw = record?.estudiante
  if (!raw || typeof raw !== 'object') return null
  const est = raw as Record<string, unknown>
  if (est.id === undefined || est.id === null) return null
  return {
    id: Number(est.id),
    nombres: String(est.nombres ?? ''),
    apellidos: String(est.apellidos ?? ''),
    dni: est.dni ? String(est.dni) : null,
    codigo_estudiante: est.codigo_estudiante ? String(est.codigo_estudiante) : null,
  }
}

function textoInicial(record: Record<string, unknown> | null, key: string, fallback = ''): string {
  const value = record?.[key]
  if (value === null || value === undefined || value === '') return fallback
  return String(value)
}

export function PagoFormModal({ record, onClose, onCreated }: PagoFormModalProps) {
  const queryClient = useQueryClient()
  const esEdicion = record !== null

  const [estudiante, setEstudiante] = useState<EstudianteHit | null>(() => extraerEstudiante(record))
  const [busqueda, setBusqueda] = useState('')
  const [resultados, setResultados] = useState<EstudianteHit[]>([])
  const [buscando, setBuscando] = useState(false)
  const [buscaError, setBuscaError] = useState('')

  const [fechaPago, setFechaPago] = useState(() => {
    const raw = textoInicial(record, 'fecha_pago', fechaHoy())
    return raw.slice(0, 10)
  })
  const [institucionId, setInstitucionId] = useState(() => textoInicial(record, 'institucion_id'))
  const [montoTotal, setMontoTotal] = useState(() => textoInicial(record, 'monto_total'))
  const [medioPago, setMedioPago] = useState(() =>
    textoInicial(record, 'medio_pago', 'Efectivo'),
  )
  const [numeroOperacion, setNumeroOperacion] = useState(() =>
    textoInicial(record, 'numero_operacion'),
  )
  const [observacion, setObservacion] = useState(() => textoInicial(record, 'observacion'))

  const [tipoDocumento, setTipoDocumento] = useState<'boleta' | 'factura'>('boleta')
  const [conceptoPagoId, setConceptoPagoId] = useState('')
  const [mes, setMes] = useState(() => String(new Date().getMonth() + 1))
  const [anio, setAnio] = useState(() => String(new Date().getFullYear()))
  const [descripcion, setDescripcion] = useState('')
  const [localError, setLocalError] = useState('')

  const institucionesQuery = useQuery({
    queryKey: ['datos-institucion', 'opciones'],
    queryFn: async () =>
      (
        await fetchAll<InstitucionHit>('datos-institucion', {
          sort: 'id',
          direction: 'asc',
        })
      ).data,
    staleTime: 60_000,
  })

  const conceptosQuery = useQuery({
    queryKey: ['concepto-pago', 'opciones'],
    queryFn: async () => {
      const res = await fetchAll<ConceptoHit>('concepto-pago', { sort: 'nombre' })
      return res.data.filter((concepto) => concepto.activo !== false)
    },
    staleTime: 60_000,
  })

  const instituciones = institucionesQuery.data ?? []
  const institucionPorDefecto = instituciones.find((item) => item.activo) ?? instituciones[0]
  const institucionEfectiva = institucionId || (institucionPorDefecto ? String(institucionPorDefecto.id) : '')

  const opcionesInstitucion: SelectOption[] = [
    { value: '', label: 'Selecciona…' },
    ...instituciones.map((institucion) => ({
      value: String(institucion.id),
      label:
        institucion.razon_social ||
        institucion.nombre_comercial ||
        `Institución #${institucion.id}`,
    })),
  ]

  const opcionesConcepto: SelectOption[] = [
    { value: '', label: '— Ninguno —' },
    ...(conceptosQuery.data ?? []).map((concepto) => ({
      value: String(concepto.id),
      label: concepto.nombre,
    })),
  ]

  const opcionesMes: SelectOption[] = [{ value: '', label: '—' }, ...MESES]

  const opcionesMedio: SelectOption[] = [
    ...(medioPago && !MEDIOS_PAGO.includes(medioPago) ? [medioPago] : []),
    ...MEDIOS_PAGO,
  ].map((medio) => ({ value: medio, label: medio }))

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      esEdicion
        ? updateOne<Record<string, unknown>>('pago', { ...payload, id: Number(record.id) })
        : storeOne<Record<string, unknown>>('pago', payload),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ['pago'] })
      if (!esEdicion) onCreated?.(data)
      onClose()
    },
  })

  const errors = fieldErrors(mutation.error)

  async function buscarEstudiante() {
    const valor = busqueda.trim()
    if (!valor) {
      setBuscaError('Escribe un DNI, código o nombre para buscar.')
      return
    }
    setBuscando(true)
    setBuscaError('')
    setResultados([])
    try {
      const campos = /^\d+$/.test(valor)
        ? ['dni', 'codigo_estudiante']
        : ['nombre_completo', 'apellidos']
      let encontrados: EstudianteHit[] = []
      for (const field of campos) {
        const res = await fetchList<EstudianteHit>('estudiante', {
          perPage: 6,
          page: 1,
          sort: 'apellidos',
          direction: 'asc',
          fields: [{ field, value: valor }],
        })
        if (res.data.length > 0) {
          encontrados = res.data
          break
        }
      }
      if (encontrados.length === 0) {
        setBuscaError('No se encontró ningún estudiante con ese dato.')
      } else if (encontrados.length === 1) {
        setEstudiante(encontrados[0])
      } else {
        setResultados(encontrados)
      }
    } catch (error) {
      setBuscaError(apiErrorMessage(error, 'No se pudo buscar al estudiante.'))
    } finally {
      setBuscando(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLocalError('')

    if (!estudiante) {
      setLocalError('Selecciona un estudiante.')
      return
    }
    if (!institucionEfectiva) {
      setLocalError('Selecciona la institución.')
      return
    }
    if (!fechaPago) {
      setLocalError('Ingresa la fecha de pago.')
      return
    }
    if (montoTotal.trim() === '' || Number.isNaN(Number(montoTotal)) || Number(montoTotal) < 0) {
      setLocalError('Ingresa un monto válido.')
      return
    }

    const payload: Record<string, unknown> = {
      estudiante_id: estudiante.id,
      institucion_id: Number(institucionEfectiva),
      fecha_pago: fechaPago,
      monto_total: Number(montoTotal),
      medio_pago: medioPago || null,
      numero_operacion: numeroOperacion.trim() || null,
      observacion: observacion.trim() || null,
    }

    if (!esEdicion) {
      payload.tipo_documento = tipoDocumento
      if (conceptoPagoId) payload.concepto_pago_id = Number(conceptoPagoId)
      if (mes) payload.mes = Number(mes)
      if (anio && !Number.isNaN(Number(anio))) payload.anio = Number(anio)
      if (descripcion.trim()) payload.descripcion = descripcion.trim()
    }

    mutation.mutate(payload)
  }

  return (
    <Modal
      open
      title={esEdicion ? 'Editar pago' : 'Registrar pago'}
      onClose={onClose}
      maxWidthClassName="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button type="submit" form="pago-form" loading={mutation.isPending}>
            {esEdicion ? 'Guardar cambios' : 'Registrar pago'}
          </Button>
        </>
      }
    >
      <form id="pago-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div className="col-span-full flex flex-col gap-2">
          <FormError error={mutation.error} />
          {localError && (
            <p
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700"
              role="alert"
            >
              {localError}
            </p>
          )}
        </div>

        <div className="col-span-full rounded-xl border border-gray-200 p-4">
          <p className="text-xs font-semibold tracking-wide text-gray-600 uppercase">Estudiante</p>
          {estudiante ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {estudiante.apellidos}, {estudiante.nombres}
                </p>
                <p className="text-xs text-gray-600">
                  DNI {estudiante.dni || '—'}
                  {estudiante.codigo_estudiante
                    ? ` · Código ${estudiante.codigo_estudiante}`
                    : ''}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEstudiante(null)
                  setResultados([])
                  setBuscaError('')
                  setBusqueda('')
                }}
              >
                Cambiar
              </Button>
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Buscar por DNI, código o nombre"
                    value={busqueda}
                    onChange={(event) => setBusqueda(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        void buscarEstudiante()
                      }
                    }}
                    placeholder="ej. 45678912 o Pérez"
                    maxLength={100}
                    disabled={buscando}
                  />
                </div>
                <Button
                  variant="secondary"
                  onClick={() => void buscarEstudiante()}
                  loading={buscando}
                >
                  Buscar
                </Button>
              </div>
              {buscaError && <p className="text-xs text-gray-700">{buscaError}</p>}
              {resultados.length > 0 && (
                <Select
                  label="Resultados"
                  options={[
                    { value: '', label: 'Selecciona al estudiante…' },
                    ...resultados.map((hit) => ({
                      value: String(hit.id),
                      label: `${hit.apellidos}, ${hit.nombres} — DNI ${hit.dni || '—'}`,
                    })),
                  ]}
                  value=""
                  onChange={(event) => {
                    const hit = resultados.find((item) => String(item.id) === event.target.value)
                    if (hit) {
                      setEstudiante(hit)
                      setResultados([])
                      setBuscaError('')
                    }
                  }}
                />
              )}
              {errors.estudiante_id && (
                <p className="text-xs text-gray-700">{errors.estudiante_id}</p>
              )}
            </div>
          )}
        </div>

        <h3 className="col-span-full border-t border-line pt-4 text-xs font-semibold tracking-wide text-gray-600 uppercase">
          Datos del pago
        </h3>

        <Input
          label="Fecha de pago"
          type="date"
          value={fechaPago}
          onChange={(event) => setFechaPago(event.target.value)}
          error={errors.fecha_pago}
          required
        />

        <Select
          label="Institución"
          options={opcionesInstitucion}
          value={institucionEfectiva}
          onChange={(event) => setInstitucionId(event.target.value)}
          error={errors.institucion_id}
          disabled={institucionesQuery.isLoading}
          required
        />

        <Input
          label="Monto total (S/)"
          type="number"
          step="0.01"
          min={0}
          inputMode="decimal"
          value={montoTotal}
          onChange={(event) => setMontoTotal(event.target.value)}
          error={errors.monto_total}
          placeholder="0.00"
          required
        />

        <Select
          label="Medio de pago"
          options={opcionesMedio}
          value={medioPago}
          onChange={(event) => setMedioPago(event.target.value)}
          error={errors.medio_pago}
        />

        <Input
          label="N° de operación"
          value={numeroOperacion}
          onChange={(event) => setNumeroOperacion(event.target.value)}
          error={errors.numero_operacion}
          maxLength={60}
          placeholder="Opcional"
        />

        <div className="col-span-full">
          <label
            htmlFor="pago-observacion"
            className="text-xs font-medium text-gray-700"
          >
            Observación
          </label>
          <textarea
            id="pago-observacion"
            value={observacion}
            onChange={(event) => setObservacion(event.target.value)}
            rows={2}
            maxLength={500}
            placeholder="Opcional"
            className="mt-2 w-full rounded-lg border border-gray-500 bg-white px-4 py-2 text-sm text-gray-900 placeholder:text-gray-600 focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
          />
          {errors.observacion && <p className="mt-1 text-xs text-gray-700">{errors.observacion}</p>}
        </div>

        {esEdicion ? (
          <p className="col-span-full text-xs text-gray-600">
            El comprobante asociado se sincroniza con los nuevos datos del pago; su serie y
            correlativo se conservan.
          </p>
        ) : (
          <>
            <h3 className="col-span-full border-t border-line pt-4 text-xs font-semibold tracking-wide text-gray-600 uppercase">
              Comprobante
            </h3>

            <Select
              label="Tipo de comprobante"
              options={[
                { value: 'boleta', label: 'Boleta de venta (B001)' },
                { value: 'factura', label: 'Factura (F001)' },
              ]}
              value={tipoDocumento}
              onChange={(event) => setTipoDocumento(event.target.value as 'boleta' | 'factura')}
              error={errors.tipo_documento}
            />

            <Select
              label="Concepto de pago"
              options={opcionesConcepto}
              value={conceptoPagoId}
              onChange={(event) => setConceptoPagoId(event.target.value)}
              error={errors.concepto_pago_id}
              disabled={conceptosQuery.isLoading}
            />

            <Select
              label="Mes"
              options={opcionesMes}
              value={mes}
              onChange={(event) => setMes(event.target.value)}
              error={errors.mes}
            />

            <Input
              label="Año"
              type="number"
              min={2000}
              max={2100}
              value={anio}
              onChange={(event) => setAnio(event.target.value)}
              error={errors.anio}
            />

            <div className="col-span-full">
              <Input
                label="Descripción del comprobante"
                value={descripcion}
                onChange={(event) => setDescripcion(event.target.value)}
                error={errors.descripcion}
                maxLength={255}
                placeholder="Opcional: se genera con el concepto y el periodo"
              />
            </div>

            <p className="col-span-full text-xs text-gray-600">
              El comprobante y su detalle se generan automáticamente al registrar el pago. El
              correlativo se asigna de forma consecutiva por tipo de documento.
            </p>
          </>
        )}
      </form>
    </Modal>
  )
}
