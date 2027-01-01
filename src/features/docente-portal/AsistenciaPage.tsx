import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import type { Pagination as PaginationInfo } from '@/lib/types'
import { docenteApi, fechaHoy, horaCorta } from '@/features/shared/api'
import type {
  AsistenciaDia,
  EstudianteRoster,
  HistorialAsistencia,
  ResumenAsistenciaMes,
} from '@/features/shared/api'
import { MESES, usePestanaDocente } from './pestana'
import { SectionCard } from '@/components/ui/SectionCard'
import {
  agruparSeccionesDocente,
  FILTROS_SECCIONES_DOCENTE,
  nombreAulaCortaDocente,
  TARJETAS_SECCION_POR_PAGINA,
} from './navigation'

type EstadoAsistencia = 'presente' | 'tardanza' | 'ausente' | 'justificado'

const PESTANAS = ['lista', 'resumen'] as const

const ESTADOS: Array<{ id: EstadoAsistencia; label: string }> = [
  { id: 'presente', label: 'Presente' },
  { id: 'tardanza', label: 'Tardanza' },
  { id: 'ausente', label: 'Ausente' },
  { id: 'justificado', label: 'Justificado' },
]

interface ResumenAsistenciaMesConClases extends ResumenAsistenciaMes {
  clases: HistorialAsistencia[]
}

/** Asistencia de tus clases: tomar lista y resumen mensual por sección. */
export function AsistenciaPage({
  embedded = false,
}: { embedded?: boolean } = {}) {
  const [params, setParams] = useSearchParams()
  const [pestana] = usePestanaDocente(
    PESTANAS,
    'lista',
    embedded ? 'asistenciaTab' : undefined,
  )
  const grupoId = Number(params.get('grupo')) || 0
  const detalleSolicitado = Number(params.get('detalle')) || 0
  const fecha = params.get('fecha') || fechaHoy()
  const filtroSolicitado = params.get('seccionesTab')
  const filtroAulas = FILTROS_SECCIONES_DOCENTE.some((filtro) => filtro.id === filtroSolicitado)
    ? filtroSolicitado!
    : 'primaria'
  const [paginaSeleccionada, setPaginaSeleccionada] = useState({
    filtro: 'primaria',
    pagina: 1,
  })
  const pagina = paginaSeleccionada.filtro === filtroAulas ? paginaSeleccionada.pagina : 1
  const setPagina = (nuevaPagina: number) => {
    setPaginaSeleccionada({ filtro: filtroAulas, pagina: nuevaPagina })
  }
  const diaFecha = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null
    const [anio, mes, dia] = fecha.split('-').map(Number)
    const fechaLocal = new Date(anio, mes - 1, dia)
    if (fechaLocal.getFullYear() !== anio || fechaLocal.getMonth() !== mes - 1 || fechaLocal.getDate() !== dia) return null
    return ((fechaLocal.getDay() + 6) % 7) + 1
  }, [fecha])

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const horario = useQuery({ queryKey: ['docente', 'horario'], queryFn: docenteApi.horario })

  const sesiones = useMemo(
    () => (horario.data ?? []).filter((detalle) => detalle.grupo_id === grupoId),
    [horario.data, grupoId],
  )
  const sesionesDelDia = useMemo(
    () => sesiones.filter((detalle) => detalle.dia_orden === diaFecha),
    [sesiones, diaFecha],
  )
  const detalleId = sesionesDelDia.some((detalle) => detalle.horario_detalle_id === detalleSolicitado)
    ? detalleSolicitado
    : detalleSolicitado === 0 && sesionesDelDia.length === 1
      ? sesionesDelDia[0].horario_detalle_id
      : 0
  const mostrarSelectorHorario = detalleId === 0 && sesionesDelDia.length > 1
  const fechaSinClase = grupoId > 0 && diaFecha !== null && sesiones.length > 0 && sesionesDelDia.length === 0

  const asistencia = useQuery({
    queryKey: ['docente', 'asistencia-dia', detalleId, fecha],
    queryFn: () => docenteApi.asistenciaDia(detalleId, fecha),
    enabled: detalleId > 0 && pestana === 'lista',
  })

  function actualizar(clave: string, valor: string) {
    const siguiente = new URLSearchParams(params)
    if (valor) siguiente.set(clave, valor)
    else siguiente.delete(clave)
    if (clave === 'fecha') siguiente.delete('detalle')
    setParams(siguiente)
  }

  const controles =
    pestana === 'lista' ? (
      <>
        {mostrarSelectorHorario && (
          <Select
            label="Horario"
            labelHidden
            containerClassName="w-64"
            value={detalleId || ''}
            disabled={!grupoId}
            onChange={(evento) => actualizar('detalle', evento.target.value)}
            options={[
              { value: '', label: 'Seleccione horario' },
              ...sesionesDelDia.map((sesion) => ({
                value: String(sesion.horario_detalle_id),
                label: horaCorta(sesion.hora_inicio),
              })),
            ]}
          />
        )}
        <Input
          label="Fecha"
          labelHidden
          type="date"
          className="w-40"
          value={fecha}
          onChange={(evento) => actualizar('fecha', evento.target.value)}
        />
      </>
    ) : null

  const tarjetasCurso = agruparSeccionesDocente(grupos.data ?? [])
  const tarjetasFiltradas = tarjetasCurso.filter((tarjeta) =>
    filtroAulas === 'tutorados'
      ? tarjeta.esTutor
      : tarjeta.nivel.toLowerCase() === filtroAulas,
  )
  const ultimaPagina = Math.max(
    1,
    Math.ceil(tarjetasFiltradas.length / TARJETAS_SECCION_POR_PAGINA),
  )
  const paginaVisible = Math.min(pagina, ultimaPagina)
  const tarjetasPagina = tarjetasFiltradas.slice(
    (paginaVisible - 1) * TARJETAS_SECCION_POR_PAGINA,
    paginaVisible * TARJETAS_SECCION_POR_PAGINA,
  )

  function cambiarFiltro(valor: string) {
    const siguiente = new URLSearchParams(params)
    siguiente.set('seccionesTab', valor)
    siguiente.delete('grupo')
    siguiente.delete('detalle')
    setParams(siguiente)
  }

  function abrirTarjeta(grupoIdTarjeta: number) {
    const siguiente = new URLSearchParams(params)
    siguiente.set('grupo', String(grupoIdTarjeta))
    siguiente.delete('detalle')
    siguiente.set('docenteTab', 'lista')
    setParams(siguiente)
  }

  function abrirResumenTarjeta(grupoIdTarjeta: number) {
    const siguiente = new URLSearchParams(params)
    siguiente.set('grupo', String(grupoIdTarjeta))
    siguiente.set('docenteTab', 'resumen')
    siguiente.delete('detalle')
    setParams(siguiente)
  }

  return (
    <div>
      {embedded ? (
        controles && <div className="mb-4 flex flex-wrap items-end gap-2">{controles}</div>
      ) : (
        <PageHeader
          title="Asistencia de tus clases"
          description={
            pestana === 'lista'
              ? 'Registra quién asistió a cada clase'
              : pestana === 'resumen'
                ? 'Insumo mensual para el reporte a Dirección'
                : 'Estudiantes con 60 días o más sin asistir'
          }
          action={
            pestana === 'lista' && grupoId === 0 ? (
              <Select
                label="Filtrar secciones"
                labelHidden
                containerClassName="w-44"
                value={filtroAulas}
                onChange={(evento) => cambiarFiltro(evento.target.value)}
                options={FILTROS_SECCIONES_DOCENTE.map((filtro) => ({
                  value: filtro.id,
                  label: filtro.label,
                }))}
              />
            ) : controles
          }
        />
      )}

      <QueryState queries={[grupos, horario]}>
        {pestana === 'resumen' ? (
          grupoId > 0 ? (
            <ResumenMes grupoId={grupoId} />
          ) : (
            tarjetasFiltradas.length === 0 ? (
              <EmptyState
                title={filtroAulas === 'tutorados' ? 'Sin aulas tutoradas' : 'Sin secciones asignadas'}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {tarjetasPagina.map((tarjeta) => (
                  <SectionCard
                    key={tarjeta.key}
                    title={`Aula: ${nombreAulaCortaDocente(tarjeta.aula)}`}
                    metaLine={
                      <div className="flex min-w-0 flex-col gap-1">
                        <span className="block truncate font-medium text-gray-700">
                          {tarjeta.curso}
                        </span>
                        <span className="block truncate">{tarjeta.totalEstudiantes} alumnos</span>
                      </div>
                    }
                    leftAction={
                      <button
                        type="button"
                        onClick={() => abrirResumenTarjeta(tarjeta.grupos[0].grupo_id)}
                        className="text-xs font-medium text-gray-700 hover:text-gray-900"
                      >
                        Ver resumen →
                      </button>
                    }
                    rightAction={null}
                  />
                ))}
              </div>
            )
          )
        ) : fechaSinClase ? (
          <p role="alert" className="text-sm text-gray-900">
            La fecha seleccionada no corresponde a una clase programada de esta sección. Elige una fecha del día de clase.
          </p>
        ) : grupoId > 0 && sesiones.length === 0 ? (
          <EmptyState
            title="Sin horario registrado"
            description="Esta sección no tiene clases programadas para tomar asistencia."
          />
        ) : detalleId > 0 ? (
          <QueryState queries={[asistencia]}>
            {asistencia.data ? (
              <EditorAsistencia key={`${detalleId}-${fecha}`} asistencia={asistencia.data} />
            ) : null}
          </QueryState>
        ) : (
          grupoId === 0 ? (
            tarjetasFiltradas.length === 0 ? (
              <EmptyState
                title={filtroAulas === 'tutorados' ? 'Sin aulas tutoradas' : 'Sin secciones asignadas'}
              />
            ) : (
              <div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {tarjetasPagina.map((tarjeta) => (
                    <SectionCard
                      key={tarjeta.key}
                      title={`Aula: ${nombreAulaCortaDocente(tarjeta.aula)}`}
                      metaLine={
                        <div className="flex min-w-0 flex-col gap-1">
                          <span className="block truncate font-medium text-gray-700">
                            {tarjeta.curso}
                          </span>
                          <span className="block truncate">{tarjeta.totalEstudiantes} alumnos</span>
                        </div>
                      }
                      leftAction={
                        <button
                          type="button"
                          onClick={() => abrirTarjeta(tarjeta.grupos[0].grupo_id)}
                          className="text-xs font-medium text-gray-700 hover:text-gray-900"
                        >
                          Tomar lista →
                        </button>
                      }
                      rightAction={
                        <button
                          type="button"
                          onClick={() => abrirResumenTarjeta(tarjeta.grupos[0].grupo_id)}
                          className="text-xs font-medium text-gray-700 hover:text-gray-900"
                        >
                          Resumen del mes
                        </button>
                      }
                    />
                  ))}
                </div>
                <Pagination
                  pagination={{
                    total: tarjetasFiltradas.length,
                    perPage: TARJETAS_SECCION_POR_PAGINA,
                    currentPage: paginaVisible,
                    lastPage: ultimaPagina,
                    from: (paginaVisible - 1) * TARJETAS_SECCION_POR_PAGINA + 1,
                    to: Math.min(
                      paginaVisible * TARJETAS_SECCION_POR_PAGINA,
                      tarjetasFiltradas.length,
                    ),
                  }}
                  onPageChange={setPagina}
                  loading={grupos.isFetching}
                />
              </div>
            )
          ) : (
            <EmptyState
              title={
                mostrarSelectorHorario
                  ? 'Elige un horario'
                  : 'Elige una clase de esta sección'
              }
              description={
                mostrarSelectorHorario
                  ? 'Selecciona el bloque horario de esta sección.'
                  : 'Selecciona la fecha y una clase programada de esta sección.'
              }
            />
          )
        )}
      </QueryState>
    </div>
  )
}
interface EditorAsistenciaProps {
  asistencia: AsistenciaDia
}

/** Lista completa: estados por estudiante y guardado masivo en una llamada. */
function EditorAsistencia({ asistencia }: EditorAsistenciaProps) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [estados, setEstados] = useState<Record<number, EstadoAsistencia>>(() =>
    Object.fromEntries(
      asistencia.estudiantes.map((estudiante) => [
        estudiante.estudiante_id,
        (estudiante.estado as EstadoAsistencia) || 'presente',
      ]),
    ),
  )

  const guardar = useMutation({
    mutationFn: () =>
      docenteApi.guardarAsistencia(
        asistencia.sesion.horario_detalle_id,
        asistencia.fecha,
        asistencia.estudiantes.map((estudiante) => ({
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
    for (const estudiante of asistencia.estudiantes) {
      const estado = estados[estudiante.estudiante_id] ?? 'presente'
      totales[estado] = (totales[estado] ?? 0) + 1
    }
    return totales
  }, [estados, asistencia.estudiantes])

  const columnas: DataTableColumn<EstudianteRoster>[] = [
    {
      key: 'fila',
      label: '#',
      numeric: true,
      render: (fila) =>
        String(
          asistencia.estudiantes.findIndex(
            (item) => item.estudiante_id === fila.estudiante_id,
          ) + 1,
        ),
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
          <Badge tone={asistencia.registrada ? 'solid' : 'neutral'}>
            {asistencia.registrada ? 'Registrada' : 'Pendiente'}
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
                  asistencia.estudiantes.map((estudiante) => [
                    estudiante.estudiante_id,
                    'presente',
                  ]),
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

      <div className="contents">
        <DataTable
          columns={columnas}
          rows={asistencia.estudiantes}
          rowKey={(fila) => String(fila.estudiante_id)}
          emptyTitle="Sin estudiantes"
          emptyDescription="Este aula aún no tiene matrículas activas."
        />
      </div>
    </div>
  )
}

/** Fecha de hoy, fija a nivel de módulo: evita recomputes impuros en render. */
const HOY = new Date()

/** Resumen del mes: conteo por estudiante (insumo SIAGIE) + sesiones del mes. */
function ResumenMes({ grupoId }: { grupoId?: number }) {
  const [params, setParams] = useSearchParams()
  const mes = Number(params.get('mes')) || HOY.getMonth() + 1
  const anio = Number(params.get('anio')) || HOY.getFullYear()
  const [pagina, setPagina] = useState(1)

  const resumen = useQuery({
    queryKey: ['docente', 'asistencia-resumen', mes, anio, grupoId],
    queryFn: async () =>
      await docenteApi.asistenciaResumen(mes, anio, grupoId) as ResumenAsistenciaMesConClases,
  })

  function actualizarPeriodo(clave: string, valor: string) {
    setPagina(1)
    const siguiente = new URLSearchParams(params)
    siguiente.set(clave, valor)
    setParams(siguiente)
  }

  const columnas: DataTableColumn<ResumenAsistenciaMes['estudiantes'][number]>[] = [
    { key: 'curso', label: 'Curso', render: (fila) => fila.curso },
    { key: 'aula', label: 'Aula', render: (fila) => fila.aula },
    {
      key: 'nombre',
      label: 'Estudiante',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre_completo}</span>,
    },
    { key: 'presente', label: 'P.', numeric: true, render: (fila) => String(fila.presente) },
    { key: 'tardanza', label: 'T.', numeric: true, render: (fila) => String(fila.tardanza) },
    { key: 'ausente', label: 'A.', numeric: true, render: (fila) => String(fila.ausente) },
    {
      key: 'justificado',
      label: 'J.',
      numeric: true,
      render: (fila) => String(fila.justificado),
    },
    {
      key: 'porcentaje',
      label: 'Asistencia',
      numeric: true,
      render: (fila) =>
        fila.porcentaje_asistencia === null ? (
          '—'
        ) : (
          <span className="tabular-nums">{fila.porcentaje_asistencia.toFixed(1)} %</span>
        ),
    },
  ]

  const columnasSesiones: DataTableColumn<HistorialAsistencia>[] = [
    { key: 'fecha', label: 'Fecha', render: (fila) => <span className="font-medium text-gray-900">{fila.fecha}</span> },
    { key: 'curso', label: 'Curso', render: (fila) => fila.curso },
    { key: 'aula', label: 'Aula', render: (fila) => fila.aula },
    { key: 'total', label: 'Estudiantes', numeric: true, render: (fila) => String(fila.total_estudiantes) },
    { key: 'presente', label: 'P.', numeric: true, render: (fila) => String(fila.presente) },
    { key: 'tardanza', label: 'T.', numeric: true, render: (fila) => String(fila.tardanza) },
    { key: 'ausente', label: 'A.', numeric: true, render: (fila) => String(fila.ausente) },
    {
      key: 'estado',
      label: 'Estado',
      render: (fila) => (
        <Badge tone={fila.estado === 'registrada' ? 'solid' : 'neutral'}>{fila.estado}</Badge>
      ),
    },
  ]

  const clases = resumen.data?.clases ?? []
  const ultimaPagina = Math.max(1, Math.ceil(clases.length / 15))
  const paginaActual = Math.min(pagina, ultimaPagina)
  const clasesPagina = clases.slice((paginaActual - 1) * 15, paginaActual * 15)
  const paginacionClases: PaginationInfo = {
    total: clases.length,
    perPage: 15,
    currentPage: paginaActual,
    lastPage: ultimaPagina,
    from: clases.length ? (paginaActual - 1) * 15 + 1 : 0,
    to: Math.min(paginaActual * 15, clases.length),
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <Select
          label="Mes"
          containerClassName="w-44"
          value={String(mes)}
          onChange={(evento) => actualizarPeriodo('mes', evento.target.value)}
          options={MESES.map((nombre, indice) => ({
            value: String(indice + 1),
            label: nombre.charAt(0).toUpperCase() + nombre.slice(1),
          }))}
        />
        <Select
          label="Año"
          containerClassName="w-28"
          value={String(anio)}
          onChange={(evento) => actualizarPeriodo('anio', evento.target.value)}
          options={[anio, anio - 1, anio - 2].map((valor) => ({
            value: String(valor),
            label: String(valor),
          }))}
        />
        <span className="pb-2 text-xs text-gray-600 tabular-nums">
          Sesiones registradas: {resumen.data?.sesiones_registradas ?? 0}
        </span>
      </div>

      <QueryState queries={[resumen]}>
        <>
          <div className="contents">
            <DataTable
              columns={columnas}
              rows={resumen.data?.estudiantes ?? []}
              rowKey={(fila) => `${fila.grupo_id}:${fila.estudiante_id}`}
              loading={resumen.isLoading}
              emptyTitle="Todavía no has registrado la asistencia"
              emptyDescription={`No hay registros en ${MESES[mes - 1]} de ${anio}.`}
            />
          </div>

          <h2 className="mt-8 mb-3 text-sm font-semibold text-gray-900">Clases del mes</h2>
          <div className="contents">
            <DataTable
              columns={columnasSesiones}
              rows={clasesPagina}
              rowKey={(fila) => String(fila.sesion_id)}
              loading={resumen.isLoading}
              emptyTitle="Sin clases registradas"
              emptyDescription={`No hay clases registradas en ${MESES[mes - 1]} de ${anio}.`}
            />
            {clases.length > 15 && (
              <Pagination
                pagination={paginacionClases}
                onPageChange={setPagina}
                loading={resumen.isFetching}
              />
            )}
          </div>
        </>
      </QueryState>
    </div>
  )
}