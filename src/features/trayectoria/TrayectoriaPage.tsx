import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { FormError } from '@/features/shared/FormError'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { MatriculaModal } from '@/features/matricula/MatriculaModal'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { formatDate } from '@/lib/format'
import { consultarTrayectoria } from './api'
import type {
  AnioTrayectoria,
  ConsultarTrayectoriaPayload,
  EventoTrayectoria,
  MovimientoTrayectoria,
  TrayectoriaEstudiante,
} from './api'
import { AccionTrayectoriaModal } from './AccionTrayectoriaModal'

type VistaTrayectoria = 'trayectoria' | 'cronologia' | 'movimientos'

const TABS_TRAYECTORIA = [
  { id: 'trayectoria', label: 'Trayectoria por año' },
  { id: 'cronologia', label: 'Historial cronológico' },
  { id: 'movimientos', label: 'Movimientos' },
]

function formatearNota(valor: number | null | undefined): string | null {
  if (valor === null || valor === undefined) return null
  return Number(valor).toFixed(2)
}

function tonoResultado(tipo: string): 'solid' | 'neutral' {
  return ['promovido', 'culminacion', 'culminacion_nivel'].includes(tipo)
    ? 'solid'
    : 'neutral'
}

function Dato({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-gray-600">{label}</dt>
      <dd className="truncate text-sm text-gray-900" title={value ?? undefined}>
        {value || '-'}
      </dd>
    </div>
  )
}

function fechaHora(valor: string | null | undefined): string {
  if (!valor) return '-'
  return formatDate(valor)
}

function resumenUbicacion(origen: EventoTrayectoria['origen']): string {
  if (!origen) return 'Sin aula'
  return [origen.nivel, origen.grado, origen.seccion ? `Sección ${origen.seccion}` : null, origen.aula]
    .filter(Boolean)
    .join(' · ')
}

function DetalleEvento({ evento }: { evento: EventoTrayectoria }) {
  if (evento.tipo_evento === 'movimiento') {
    return (
      <dl className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-2">
        <Dato
          label="Recorrido"
          value={
            evento.origen || evento.destino
              ? `${resumenUbicacion(evento.origen)} → ${resumenUbicacion(evento.destino)}`
              : null
          }
        />
        <Dato
          label="Situación"
          value={
            evento.situacion_anterior || evento.situacion_nueva
              ? `${evento.situacion_anterior ?? 'Sin estado'} → ${evento.situacion_nueva ?? 'Sin estado'}`
              : null
          }
        />
        <Dato label="Motivo" value={evento.motivo} />
        <Dato label="Documento" value={evento.documento_referencia} />
        <Dato label="Observaciones" value={evento.observacion} />
        <Dato label="Responsable" value={evento.usuario?.nombre ?? null} />
      </dl>
    )
  }

  if (evento.tipo_evento === 'situacion' && evento.situacion) {
    return (
      <dl className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-2">
        <Dato
          label="Grado"
          value={[evento.situacion.nivel?.nombre, evento.situacion.grado?.nombre]
            .filter(Boolean)
            .join(' · ') || null}
        />
        <Dato label="Documento" value={evento.situacion.documento_referencia} />
        <Dato label="Observaciones" value={evento.situacion.observacion} />
        <Dato label="Responsable" value={evento.situacion.usuario?.nombre ?? null} />
      </dl>
    )
  }

  if (evento.tipo_evento === 'resultado_academico' && evento.resultado_academico) {
    const resultado = evento.resultado_academico
    return (
      <dl className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-2">
        <Dato label="Promedio general" value={formatearNota(resultado.promedio_general)} />
        <Dato
          label="Cursos"
          value={`${resultado.cursos_aprobados} aprobados de ${resultado.cursos_totales}`}
        />
        <Dato label="Grado sugerido" value={resultado.grado_sugerido} />
        <Dato label="Detalle" value={resultado.mensaje || resultado.situacion_academica} />
      </dl>
    )
  }

  if (evento.tipo_evento === 'matricula' && evento.matricula) {
    return (
      <dl className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-2">
        <Dato label="Código" value={evento.matricula.codigo_matricula} />
        <Dato
          label="Ubicación"
          value={[evento.matricula.grado, evento.matricula.seccion ? `Sección ${evento.matricula.seccion}` : null, evento.matricula.aula]
            .filter(Boolean)
            .join(' · ')}
        />
        <Dato label="Inicio" value={fechaHora(evento.matricula.fecha_inicio)} />
        <Dato label="Fin" value={fechaHora(evento.matricula.fecha_fin)} />
      </dl>
    )
  }

  return null
}

function TarjetaAnio({ anio }: { anio: AnioTrayectoria }) {
  const resultado = anio.resultado_academico
  const documentos = anio.documentos ?? []
  const observaciones = anio.observaciones ?? []

  return (
    <article className="grid gap-4 rounded-xl border border-line-soft p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-gray-600">Año lectivo</p>
          <h3 className="text-base font-semibold text-gray-900">
            {anio.anio_lectivo?.nombre ?? 'Sin año lectivo'}
          </h3>
          <p className="text-xs text-gray-600">
            {[anio.nivel, anio.grado, anio.seccion ? `Sección ${anio.seccion}` : null, anio.aula]
              .filter(Boolean)
              .join(' · ') || 'Sin ubicación registrada'}
          </p>
        </div>
        <Badge tone={tonoResultado(resultado.tipo)}>{resultado.etiqueta}</Badge>
      </div>

      <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        <Dato label="Fecha de matrícula" value={fechaHora(anio.fecha_matricula)} />
        <Dato label="Fecha de inicio" value={fechaHora(anio.fecha_inicio)} />
        <Dato label="Fecha de fin" value={fechaHora(anio.fecha_fin)} />
        <Dato
          label="Estado de matrícula"
          value={anio.estado_matricula_etiqueta ?? anio.estado_matricula}
        />
        <Dato label="Tipo de matrícula" value={anio.tipo_matricula} />
        <Dato label="Promedio general" value={formatearNota(resultado.promedio_general)} />
        <Dato
          label="Cursos aprobados"
          value={`${resultado.cursos_aprobados} de ${resultado.cursos_totales}`}
        />
        <Dato
          label="Cursos desaprobados"
          value={String(resultado.cursos_desaprobados)}
        />
        <Dato label="Grado sugerido" value={resultado.grado_sugerido} />
      </dl>

      <div className="rounded-lg border border-line-soft p-3">
        <p className="text-xs text-gray-600">Resultado académico</p>
        <p className="text-sm text-gray-900">
          {resultado.etiqueta}
          {resultado.mensaje ? ` · ${resultado.mensaje}` : ''}
        </p>
        {resultado.situacion_academica && (
          <p className="mt-1 text-xs text-gray-600">{resultado.situacion_academica}</p>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-gray-700">
          Cambios, traslados, retiros y reincorporaciones del año
        </p>
        {anio.movimientos.length === 0 ? (
          <p className="text-sm text-gray-600">Sin movimientos registrados en este año.</p>
        ) : (
          <ul className="grid gap-2">
            {anio.movimientos.map((movimiento) => (
              <li
                key={movimiento.id}
                className="rounded-lg border border-line-soft px-3 py-2 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-gray-900">{movimiento.etiqueta}</span>
                  <span className="text-xs text-gray-600">
                    {fechaHora(movimiento.fecha_movimiento)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-700">
                  {resumenUbicacion(movimiento.origen)} → {resumenUbicacion(movimiento.destino)}
                  {movimiento.motivo ? ` · ${movimiento.motivo}` : ''}
                </p>
                <p className="text-xs text-gray-600">
                  {[
                    movimiento.documento_referencia
                      ? `Documento: ${movimiento.documento_referencia}`
                      : null,
                    movimiento.observacion ? `Observación: ${movimiento.observacion}` : null,
                    movimiento.usuario?.nombre ? `Responsable: ${movimiento.usuario.nombre}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Sin documento ni observaciones adicionales'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {(documentos.length > 0 || observaciones.length > 0) && (
        <dl className="grid gap-x-4 gap-y-3 border-t border-line-soft pt-3 sm:grid-cols-2">
          {documentos.length > 0 && (
            <Dato label="Documentos del año" value={documentos.join(' · ')} />
          )}
          {observaciones.length > 0 && (
            <Dato label="Observaciones del año" value={observaciones.join(' · ')} />
          )}
        </dl>
      )}
    </article>
  )
}

export function TrayectoriaPage() {
  const permisos = useMenuPermissions('/matricula')
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [texto, setTexto] = useState(() => searchParams.get('identificador') ?? '')
  const [buscaError, setBuscaError] = useState('')
  const [vista, setVista] = useState<VistaTrayectoria>('trayectoria')
  const [accionAbierta, setAccionAbierta] = useState(false)
  const [reincorporarAbierto, setReincorporarAbierto] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const consultaRequest = useMemo<ConsultarTrayectoriaPayload | null>(() => {
    const identificador = searchParams.get('identificador')?.trim()
    if (identificador) return { identificador }

    const estudianteId = Number(searchParams.get('estudiante_id'))
    if (Number.isFinite(estudianteId) && estudianteId > 0) {
      return { estudiante_id: estudianteId }
    }

    return null
  }, [searchParams])

  const query = useQuery({
    queryKey: ['trayectoria', 'consulta', consultaRequest],
    queryFn: () => consultarTrayectoria(consultaRequest as ConsultarTrayectoriaPayload),
    enabled: consultaRequest !== null,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  })

  if (!permisos?.ver) return <ForbiddenPage />

  const puedeEditar = permisos.editar
  const puedeCrear = permisos.crear
  const data = query.data

  function consultar() {
    const valor = texto.trim()
    if (!valor) {
      setBuscaError('Ingresa el DNI o código del estudiante.')
      return
    }
    setBuscaError('')
    setMensaje('')
    setVista('trayectoria')
    setSearchParams({ identificador: valor })
  }

  function actualizarTrayectoria(nueva: TrayectoriaEstudiante, textoMensaje: string) {
    queryClient.setQueryData(['trayectoria', 'consulta', consultaRequest], nueva)
    setMensaje(textoMensaje)
    setAccionAbierta(false)
    setReincorporarAbierto(false)
    void queryClient.invalidateQueries({ queryKey: ['matricula'], refetchType: 'none' })
    void queryClient.invalidateQueries({ queryKey: ['historial-matricula'], refetchType: 'none' })
    void queryClient.invalidateQueries({ queryKey: ['egreso'], refetchType: 'none' })
    void queryClient.invalidateQueries({ queryKey: ['estudiante'], refetchType: 'none' })
  }

  const columnasMovimientos: DataTableColumn<MovimientoTrayectoria>[] = [
    {
      key: 'fecha',
      label: 'Fecha',
      render: (row) => <span>{fechaHora(row.fecha_movimiento)}</span>,
    },
    {
      key: 'matricula',
      label: 'Matrícula',
      render: (row) => <span>{row.matricula?.codigo_matricula ?? '-'}</span>,
    },
    {
      key: 'movimiento',
      label: 'Movimiento',
      render: (row) => (
        <div className="grid gap-0.5">
          <span className="font-medium text-gray-900">{row.etiqueta}</span>
          <span className="text-xs text-gray-600">
            {row.situacion_anterior || row.situacion_nueva
              ? `${row.situacion_anterior ?? 'Sin estado'} → ${row.situacion_nueva ?? 'Sin estado'}`
              : '-'}
          </span>
        </div>
      ),
    },
    {
      key: 'origen',
      label: 'Origen',
      render: (row) => <span>{resumenUbicacion(row.origen)}</span>,
    },
    {
      key: 'destino',
      label: 'Destino',
      render: (row) => <span>{resumenUbicacion(row.destino)}</span>,
    },
    {
      key: 'motivo',
      label: 'Motivo y documento',
      render: (row) => (
        <div className="grid gap-0.5">
          <span>{row.motivo ?? '-'}</span>
          <span className="text-xs text-gray-600">
            {row.documento_referencia ?? 'Sin documento'}
          </span>
        </div>
      ),
    },
    {
      key: 'usuario',
      label: 'Responsable',
      render: (row) => <span>{row.usuario?.nombre ?? '-'}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Trayectoria Académica"
        description="Situación actual, movimientos, resultados académicos e historial del estudiante."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-56">
              <Input
                label="DNI o código del estudiante"
                labelHidden
                value={texto}
                onChange={(event) => {
                  setTexto(event.target.value)
                  setBuscaError('')
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') consultar()
                }}
                placeholder="DNI o código del estudiante"
                maxLength={50}
              />
            </div>
            <Button variant="secondary" onClick={consultar}>
              <MagnifyingGlass size={16} weight="bold" />
              Consultar trayectoria
            </Button>
            {buscaError && (
              <span className="max-w-56 truncate text-xs text-gray-700" title={buscaError}>
                {buscaError}
              </span>
            )}
          </div>
        }
      />

      {mensaje && (
        <p
          role="status"
          className="mb-4 rounded-xl border border-gray-900 bg-gray-900 px-4 py-3 text-sm text-white"
        >
          {mensaje}
        </p>
      )}

      {!consultaRequest ? (
        <div className="rounded-xl border border-line-soft bg-white">
          <EmptyState
            title="Consulta la trayectoria de un estudiante"
            description="Ingresa el DNI o código del estudiante para ver su situación actual, matrículas, movimientos, resultados académicos e historial cronológico."
          />
        </div>
      ) : query.isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-line-soft bg-white py-12 text-sm text-gray-600">
          <Spinner size="lg" />
          Consultando trayectoria...
        </div>
      ) : query.isError ? (
        <FormError error={query.error} />
      ) : data ? (
        <div className="grid gap-5">
          <section className="grid gap-4 rounded-xl border border-line-soft bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-gray-600">
                  {data.estudiante.dni ? `DNI ${data.estudiante.dni}` : 'Sin DNI'}
                  {data.estudiante.codigo_estudiante
                    ? ` · Código ${data.estudiante.codigo_estudiante}`
                    : ''}
                </p>
                <h2 className="truncate text-lg font-semibold text-gray-900">
                  {data.estudiante.nombre_completo}
                </h2>
                <p className="mt-1 text-xs text-gray-600">
                  Estado del estudiante: {data.estudiante.estado_etiqueta ?? data.estudiante.estado ?? '-'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Badge tone={data.situacion_actual.es_vigente ? 'solid' : 'neutral'}>
                  {data.situacion_actual.etiqueta}
                </Badge>
                {data.situacion_actual.fecha && (
                  <span className="text-xs text-gray-600">
                    {fechaHora(data.situacion_actual.fecha)}
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-line-soft p-3">
              <p className="text-xs text-gray-600">Situación actual</p>
              <p className="text-sm text-gray-900">{data.situacion_actual.descripcion}</p>
              {data.situacion_actual.egreso && (
                <p className="mt-1 text-xs text-gray-600">
                  {[
                    data.situacion_actual.egreso.etiqueta,
                    data.situacion_actual.egreso.documento_referencia
                      ? `Documento ${data.situacion_actual.egreso.documento_referencia}`
                      : null,
                    data.situacion_actual.egreso.usuario?.nombre
                      ? `Responsable ${data.situacion_actual.egreso.usuario.nombre}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>

            {data.situacion_actual.ultima_matricula && (
              <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                <Dato
                  label="Última matrícula"
                  value={data.situacion_actual.ultima_matricula.codigo_matricula}
                />
                <Dato
                  label="Grado y sección"
                  value={[
                    data.situacion_actual.ultima_matricula.grado,
                    data.situacion_actual.ultima_matricula.seccion
                      ? `Sección ${data.situacion_actual.ultima_matricula.seccion}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                />
                <Dato
                  label="Estado de la matrícula"
                  value={
                    data.situacion_actual.ultima_matricula.estado_etiqueta ??
                    data.situacion_actual.ultima_matricula.estado
                  }
                />
                <Dato
                  label="Año lectivo"
                  value={data.situacion_actual.ultima_matricula.anio_lectivo?.nombre}
                />
                <Dato
                  label="Fecha de matrícula"
                  value={fechaHora(data.situacion_actual.ultima_matricula.fecha_matricula)}
                />
                <Dato
                  label="Limitaciones"
                  value={
                    data.situacion_actual.ultima_matricula.es_vigente
                      ? 'Matrícula vigente'
                      : 'Matrícula no vigente'
                  }
                />
              </dl>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-line-soft pt-3">
              {data.puede_reincorporar && puedeCrear && (
                <Button variant="secondary" onClick={() => setReincorporarAbierto(true)}>
                  Reincorporar / nueva matrícula
                </Button>
              )}
              {data.permite_operaciones && puedeEditar && (
                <Button onClick={() => setAccionAbierta(true)}>
                  Registrar movimiento o situación
                </Button>
              )}
            </div>
          </section>

          <TabNavigation
            items={TABS_TRAYECTORIA}
            activeId={vista}
            label="Vistas de la trayectoria académica"
            onSelect={(id) => setVista(id as VistaTrayectoria)}
          />

          {vista === 'trayectoria' && (
            <div className="grid gap-4">
              {data.trayectoria.length === 0 ? (
                <div className="rounded-xl border border-line-soft bg-white">
                  <EmptyState
                    title="Sin matrículas registradas"
                    description="El estudiante aún no tiene matrículas en la institución."
                  />
                </div>
              ) : (
                [...data.trayectoria].reverse().map((anio) => (
                  <TarjetaAnio key={anio.anio_lectivo_id} anio={anio} />
                ))
              )}
            </div>
          )}

          {vista === 'cronologia' && (
            <div className="grid gap-3">
              {data.linea_tiempo.length === 0 ? (
                <div className="rounded-xl border border-line-soft bg-white">
                  <EmptyState
                    title="Sin eventos registrados"
                    description="No hay matrículas, movimientos ni resultados académicos para mostrar."
                  />
                </div>
              ) : (
                data.linea_tiempo.map((evento, indice) => (
                  <article
                    key={`${evento.id}-${indice}`}
                    className="rounded-xl border border-line-soft bg-white p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-gray-600">
                          {fechaHora(evento.fecha)}
                          {evento.anio_lectivo?.nombre
                            ? ` · Año lectivo ${evento.anio_lectivo.nombre}`
                            : ''}
                        </p>
                        <h3 className="text-sm font-semibold text-gray-900">
                          {evento.titulo}
                        </h3>
                      </div>
                      <Badge tone={evento.tipo_evento === 'situacion' ? 'neutral' : 'solid'}>
                        {evento.tipo_evento === 'matricula'
                          ? 'Matrícula'
                          : evento.tipo_evento === 'movimiento'
                            ? 'Movimiento'
                            : evento.tipo_evento === 'situacion'
                              ? 'Situación'
                              : 'Resultado académico'}
                      </Badge>
                    </div>
                    {evento.descripcion && (
                      <p className="mt-2 text-sm text-gray-700">{evento.descripcion}</p>
                    )}
                    <DetalleEvento evento={evento} />
                  </article>
                ))
              )}
            </div>
          )}

          {vista === 'movimientos' && (
            <div className="overflow-hidden rounded-xl border border-line-soft bg-white">
              {data.movimientos.length === 0 ? (
                <EmptyState
                  title="Sin movimientos"
                  description="La trayectoria del estudiante aún no registra cambios, traslados, retiros ni reincorporaciones."
                />
              ) : (
                <DataTable
                  columns={columnasMovimientos}
                  rows={data.movimientos}
                  rowKey={(row) => row.id}
                  minWidthClassName="min-w-[960px]"
                />
              )}
            </div>
          )}

          {accionAbierta && (
            <AccionTrayectoriaModal
              trayectoria={data}
              acciones={data.catalogo_acciones}
              onClose={() => setAccionAbierta(false)}
              onUpdated={actualizarTrayectoria}
              onReincorporar={() => {
                setAccionAbierta(false)
                setReincorporarAbierto(true)
              }}
            />
          )}

          {reincorporarAbierto && (
            <MatriculaModal
              key={`trayectoria-${data.estudiante.id}`}
              dni={data.estudiante.dni ?? data.estudiante.codigo_estudiante ?? ''}
              puedeCrear={puedeCrear}
              puedeEditar={puedeEditar}
              onClose={() => {
                setReincorporarAbierto(false)
                void queryClient.invalidateQueries({
                  queryKey: ['trayectoria', 'consulta', consultaRequest],
                })
              }}
            />
          )}
        </div>
      ) : null}
    </div>
  )
}
