import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import { docenteApi, fechaHoy, horaCorta } from '@/features/shared/api'
import type { EstudianteRoster, HistorialAsistencia, Planilla } from '@/features/shared/api'

type EstadoAsistencia = 'presente' | 'tardanza' | 'ausente' | 'justificado'
type Pestana = 'planilla' | 'historial'

const ESTADOS: Array<{ id: EstadoAsistencia; label: string }> = [
  { id: 'presente', label: 'Presente' },
  { id: 'tardanza', label: 'Tardanza' },
  { id: 'ausente', label: 'Ausente' },
  { id: 'justificado', label: 'Justificado' },
]

/** Asistencia: planilla masiva por sesión y historial propio. */
export function AsistenciaPage() {
  const [params, setParams] = useSearchParams()
  const pestana = (params.get('tab') as Pestana) === 'historial' ? 'historial' : 'planilla'
  const grupoId = Number(params.get('grupo')) || 0
  const detalleSolicitado = Number(params.get('detalle')) || 0
  const fecha = params.get('fecha') || fechaHoy()

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const horario = useQuery({ queryKey: ['docente', 'horario'], queryFn: docenteApi.horario })

  const sesiones = useMemo(
    () => (horario.data ?? []).filter((detalle) => detalle.grupo_id === grupoId),
    [horario.data, grupoId],
  )
  const detalleId = sesiones.some((detalle) => detalle.horario_detalle_id === detalleSolicitado)
    ? detalleSolicitado
    : 0

  const planilla = useQuery({
    queryKey: ['docente', 'planilla', detalleId, fecha],
    queryFn: () => docenteApi.planilla(detalleId, fecha),
    enabled: detalleId > 0 && pestana === 'planilla',
  })

  function actualizar(clave: string, valor: string) {
    const siguiente = new URLSearchParams(params)
    if (valor) siguiente.set(clave, valor)
    else siguiente.delete(clave)
    setParams(siguiente)
  }

  function cambiarPestana(id: string) {
    const siguiente = new URLSearchParams(params)
    siguiente.set('tab', id)
    setParams(siguiente)
  }

  const controles = pestana === 'planilla' && (
    <>
      <Select
        label="Grupo"
        labelHidden
        containerClassName="w-56"
        value={grupoId || ''}
        onChange={(evento) => {
          const siguiente = new URLSearchParams(params)
          siguiente.set('grupo', evento.target.value)
          siguiente.delete('detalle')
          setParams(siguiente)
        }}
        options={[
          { value: '', label: 'Seleccione grupo' },
          ...(grupos.data ?? []).map((grupo) => ({
            value: String(grupo.grupo_id),
            label: `${grupo.curso} · ${grupo.aula}`,
          })),
        ]}
      />
      <Select
        label="Sesión"
        labelHidden
        containerClassName="w-64"
        value={detalleId || ''}
        disabled={!grupoId}
        onChange={(evento) => actualizar('detalle', evento.target.value)}
        options={[
          { value: '', label: grupoId ? 'Seleccione sesión' : 'Primero elija un grupo' },
          ...sesiones.map((sesion) => ({
            value: String(sesion.horario_detalle_id),
            label: `${sesion.dia} ${horaCorta(sesion.hora_inicio)} · ${sesion.curso}`,
          })),
        ]}
      />
      <Input
        label="Fecha"
        labelHidden
        type="date"
        className="w-40"
        value={fecha}
        onChange={(evento) => actualizar('fecha', evento.target.value)}
      />
    </>
  )

  return (
    <div>
      <PageHeader title="Asistencia" description="Planillas de tus grupos" action={controles} />

      <div className="mb-4">
        <TabNavigation
          items={[
            { id: 'planilla', label: 'Planilla' },
            { id: 'historial', label: 'Historial' },
          ]}
          activeId={pestana}
          label="Secciones de asistencia"
          onSelect={cambiarPestana}
        />
      </div>

      <QueryState queries={[grupos, horario]}>
        {pestana === 'historial' ? (
          <HistorialAsistencia />
        ) : detalleId > 0 ? (
          <QueryState queries={[planilla]}>
            {planilla.data ? <PlanillaEditor key={`${detalleId}-${fecha}`} planilla={planilla.data} /> : null}
          </QueryState>
        ) : (
          <EmptyState
            title="Sin sesión seleccionada"
            description="Seleccione un grupo y una sesión para cargar la planilla."
          />
        )}
      </QueryState>
    </div>
  )
}

interface PlanillaEditorProps {
  planilla: Planilla
}

/** Planilla completa: estados por estudiante y guardado masivo en una llamada. */
function PlanillaEditor({ planilla }: PlanillaEditorProps) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [estados, setEstados] = useState<Record<number, EstadoAsistencia>>(() =>
    Object.fromEntries(
      planilla.estudiantes.map((estudiante) => [
        estudiante.estudiante_id,
        (estudiante.estado as EstadoAsistencia) || 'presente',
      ]),
    ),
  )

  const guardar = useMutation({
    mutationFn: () =>
      docenteApi.guardarPlanilla(
        planilla.sesion.horario_detalle_id,
        planilla.fecha,
        planilla.estudiantes.map((estudiante) => ({
          estudiante_id: estudiante.estudiante_id,
          estado: estados[estudiante.estudiante_id] ?? 'presente',
        })),
      ),
    onSuccess: () => {
      setMensaje('Asistencia guardada correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar la asistencia.')),
  })

  const conteo = useMemo(() => {
    const totales: Record<string, number> = { presente: 0, tardanza: 0, ausente: 0, justificado: 0 }
    for (const estudiante of planilla.estudiantes) {
      const estado = estados[estudiante.estudiante_id] ?? 'presente'
      totales[estado] = (totales[estado] ?? 0) + 1
    }
    return totales
  }, [estados, planilla.estudiantes])

  const columnas: DataTableColumn<EstudianteRoster>[] = [
    {
      key: 'fila',
      label: '#',
      numeric: true,
      render: (fila) =>
        String(planilla.estudiantes.findIndex((item) => item.estudiante_id === fila.estudiante_id) + 1),
    },
    { key: 'dni', label: 'DNI', render: (fila) => fila.dni ?? '—' },
    {
      key: 'nombre',
      label: 'Estudiante',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre_completo}</span>,
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (fila) => (
        <div className="flex flex-wrap gap-2">
          {ESTADOS.map((opcion) => {
            const activo = estados[fila.estudiante_id] === opcion.id
            return (
              <button
                key={opcion.id}
                type="button"
                aria-pressed={activo}
                onClick={() =>
                  setEstados((anterior) => ({ ...anterior, [fila.estudiante_id]: opcion.id }))
                }
                className={`h-8 rounded-lg border px-2 text-xs font-medium transition-colors ${
                  activo
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {opcion.label}
              </button>
            )
          })}
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <Badge tone={planilla.registrada ? 'solid' : 'neutral'}>
            {planilla.registrada ? 'Registrada' : 'Pendiente'}
          </Badge>
          <span className="tabular-nums">
            Presentes {conteo.presente} · Tardanzas {conteo.tardanza} · Ausentes {conteo.ausente} ·
            Justificados {conteo.justificado}
          </span>
          {mensaje && <span className="font-medium text-gray-900">{mensaje}</span>}
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setEstados(
                Object.fromEntries(
                  planilla.estudiantes.map((estudiante) => [estudiante.estudiante_id, 'presente']),
                ),
              )
            }
          >
            Todos presentes
          </Button>
          <Button size="sm" loading={guardar.isPending} onClick={() => guardar.mutate()}>
            Guardar
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
        <DataTable
          columns={columnas}
          rows={planilla.estudiantes}
          rowKey={(fila) => String(fila.estudiante_id)}
          emptyTitle="Sin estudiantes"
          emptyDescription="Este aula aún no tiene matrículas activas."
        />
      </div>
    </div>
  )
}

/** Historial paginado de planillas registradas por el docente. */
function HistorialAsistencia() {
  const [pagina, setPagina] = useState(1)
  const historial = useQuery({
    queryKey: ['docente', 'historial', pagina],
    queryFn: () => docenteApi.historial(pagina),
    placeholderData: keepPreviousData,
  })

  const columnas: DataTableColumn<HistorialAsistencia>[] = [
    { key: 'fecha', label: 'Fecha', render: (fila) => <span className="font-medium text-gray-900">{fila.fecha}</span> },
    { key: 'curso', label: 'Curso', render: (fila) => fila.curso },
    { key: 'grupo', label: 'Grupo', render: (fila) => fila.grupo },
    { key: 'aula', label: 'Aula', render: (fila) => fila.aula },
    { key: 'total', label: 'Estudiantes', numeric: true, render: (fila) => String(fila.total_estudiantes) },
    { key: 'presente', label: 'P.', numeric: true, render: (fila) => String(fila.presente) },
    { key: 'tardanza', label: 'T.', numeric: true, render: (fila) => String(fila.tardanza) },
    { key: 'ausente', label: 'A.', numeric: true, render: (fila) => String(fila.ausente) },
    {
      key: 'estado',
      label: 'Estado',
      render: (fila) => <Badge tone={fila.estado === 'registrada' ? 'solid' : 'neutral'}>{fila.estado}</Badge>,
    },
  ]

  return (
    <QueryState queries={[historial]}>
      <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
        <DataTable
          columns={columnas}
          rows={historial.data?.data ?? []}
          rowKey={(fila) => String(fila.sesion_id)}
          loading={historial.isLoading}
          emptyTitle="Sin planillas registradas"
          emptyDescription="Todavía no has registrado asistencia."
        />
        {historial.data?.pagination && (
          <Pagination
            pagination={historial.data.pagination}
            onPageChange={setPagina}
            loading={historial.isFetching}
          />
        )}
      </div>
    </QueryState>
  )
}

