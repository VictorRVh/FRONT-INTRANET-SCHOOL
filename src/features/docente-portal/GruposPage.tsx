import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowUpRight, Eye, PencilSimple, Plus } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import { docenteApi } from '@/features/shared/api'
import type {
  Citacion,
  EstudianteRoster,
  GrupoDocente,
  RegistroTutoria,
} from '@/features/shared/api'
import { usePestanaDocente } from './pestana'

const PESTANAS = ['estudiantes', 'resumen', 'tutoria'] as const

/** Mis Secciones: listado propio y detalle por sección. */
export function GruposPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const grupoId = Number(params.get('grupo')) || 0

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })

  if (grupoId > 0) {
    return (
      <DetalleGrupo
        grupoId={grupoId}
        onVolver={() => {
          const siguiente = new URLSearchParams(params)
          siguiente.delete('grupo')
          siguiente.delete('docenteTab')
          setParams(siguiente)
        }}
      />
    )
  }

  const columnas: DataTableColumn<GrupoDocente>[] = [
    {
      key: 'curso',
      label: 'Curso',
      render: (grupo) => <span className="font-medium text-gray-900">{grupo.curso}</span>,
    },
    { key: 'nombre', label: 'Grupo', render: (grupo) => grupo.nombre },
    { key: 'aula', label: 'Aula', render: (grupo) => grupo.aula },
    {
      key: 'estudiantes',
      label: 'Estudiantes',
      numeric: true,
      render: (grupo) => String(grupo.total_estudiantes),
    },
    {
      key: 'sesiones',
      label: 'Sesiones/sem.',
      numeric: true,
      render: (grupo) => String(grupo.sesiones_semana),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (grupo) => (
        <Badge tone={grupo.estado === 'activo' ? 'solid' : 'neutral'}>{grupo.estado}</Badge>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Mis Secciones" description="Secciones asignadas a tu cuenta" />
      <QueryState queries={[grupos]}>
        <div className="contents">
          <DataTable
            columns={columnas}
            rows={grupos.data ?? []}
            rowKey={(grupo) => String(grupo.grupo_id)}
            loading={grupos.isLoading}
            emptyTitle="Sin secciones asignadas"
            emptyDescription="La coordinación aún no te ha asignado secciones para este año lectivo."
            rowActions={(grupo) => (
              <>
                <ActionButton
                  label="Ver sección"
                  onClick={() => setParams({ grupo: String(grupo.grupo_id) })}
                >
                  <Eye size={16} />
                </ActionButton>
                <ActionButton
                  label="Registrar asistencia"
                  onClick={() => navigate(`/docente/asistencia?grupo=${grupo.grupo_id}`)}
                >
                  <ArrowUpRight size={16} />
                </ActionButton>
              </>
            )}
          />
        </div>
      </QueryState>
    </div>
  )
}

interface DetalleGrupoProps {
  grupoId: number
  onVolver: () => void
}

function DetalleGrupo({ grupoId, onVolver }: DetalleGrupoProps) {
  const [pestana] = usePestanaDocente(PESTANAS, 'estudiantes')
  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const roster = useQuery({
    queryKey: ['docente', 'roster', grupoId],
    queryFn: () => docenteApi.roster(grupoId),
  })

  const grupo = roster.data?.grupo
  const titulo = grupo ? `${grupo.curso} · ${grupo.aula}` : 'Sección'
  // RN-12: la pestaña Tutoría solo existe con cargo Tutor en el aula.
  const esTutor = (grupos.data ?? []).some((item) => item.grupo_id === grupoId && item.es_tutor)

  const columnasEstudiantes: DataTableColumn<EstudianteRoster>[] = [
    { key: 'codigo', label: 'Código', render: (fila) => fila.codigo ?? '—' },
    { key: 'dni', label: 'DNI', render: (fila) => fila.dni ?? '—' },
    {
      key: 'nombre',
      label: 'Estudiante',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre_completo}</span>,
    },
    { key: 'estado', label: 'Estado', render: (fila) => <Badge>{fila.estado_estudiante}</Badge> },
  ]

  return (
    <div>
      <PageHeader
        title={titulo}
        description="Sección asignada a tu cuenta"
        action={
          <Button variant="secondary" size="sm" onClick={onVolver}>
            <ArrowLeft size={16} weight="bold" />
            Volver
          </Button>
        }
      />

      {pestana === 'estudiantes' && (
        <QueryState queries={[roster]}>
          <div className="contents">
            <DataTable
              columns={columnasEstudiantes}
              rows={roster.data?.estudiantes ?? []}
              rowKey={(fila) => String(fila.estudiante_id)}
              loading={roster.isLoading}
              emptyTitle="Sin estudiantes"
              emptyDescription="Esta sección aún no tiene matrículas activas."
            />
          </div>
        </QueryState>
      )}

      {pestana === 'resumen' && <ResumenSeccion grupoId={grupoId} />}

      {pestana === 'tutoria' &&
        (esTutor ? (
          <TutoriaSeccion grupoId={grupoId} />
        ) : (
          <EmptyState
            title="No eres tutor de esta sección"
            description="La tutoría es una asignación por aula. Pide a Coordinación que te asigne el cargo Tutor."
          />
        ))}
    </div>
  )
}

/** Resumen: contadores de la sección y accesos rápidos a los módulos. */
function ResumenSeccion({ grupoId }: { grupoId: number }) {
  const navigate = useNavigate()
  const resumen = useQuery({
    queryKey: ['docente', 'resumen', grupoId],
    queryFn: () => docenteApi.resumen(grupoId),
  })

  const accesos = [
    { id: 'asistencia', label: 'Asistencia', detalle: 'Tomar lista y avisos' },
    { id: 'planificacion', label: 'Planificación', detalle: 'Plan del año, unidades y clases' },
    { id: 'evaluacion', label: 'Evaluación', detalle: 'Notas e informe del periodo' },
    { id: 'convivencia', label: 'Convivencia', detalle: 'Faltas leves y reportes' },
  ]

  return (
    <QueryState queries={[resumen]}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metrica label="Estudiantes" valor={resumen.data?.total_estudiantes ?? 0} />
        <Metrica label="Clases hoy" valor={resumen.data?.sesiones_hoy ?? 0} />
        <Metrica
          label="Asistencia pendiente"
          valor={resumen.data?.asistencia_pendiente ?? 0}
          alerta={(resumen.data?.asistencia_pendiente ?? 0) > 0}
        />
        <Metrica
          label="Avisos de inasistencia"
          valor={resumen.data?.avisos_inasistencia ?? 0}
          alerta={(resumen.data?.avisos_inasistencia ?? 0) > 0}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {accesos.map((acceso) => (
          <button
            key={acceso.id}
            type="button"
            onClick={() => navigate(`/docente/${acceso.id}?grupo=${grupoId}`)}
            className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-left transition-colors hover:border-gray-900"
          >
            <span className="block text-sm font-semibold text-gray-900">{acceso.label}</span>
            <span className="mt-0.5 block text-xs text-gray-600">{acceso.detalle}</span>
          </button>
        ))}
      </div>

      <p className="mt-4 text-xs text-gray-600">
        Último registro de asistencia:{' '}
        <span className="tabular-nums">{resumen.data?.ultimo_registro_asistencia ?? '—'}</span>
      </p>
    </QueryState>
  )
}

function Metrica({ label, valor, alerta }: { label: string; valor: number; alerta?: boolean }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-white px-4 py-3">
      <span className="flex items-center gap-2 text-xs text-gray-600">
        {label}
        {alerta && <Badge tone="solid">Requiere acción</Badge>}
      </span>
      <span className="mt-1 block text-2xl font-semibold text-gray-900 tabular-nums">{valor}</span>
    </div>
  )
}

/** Tutoría: PTA, registros de tutoría y citaciones a familias (cargo Tutor). */
function TutoriaSeccion({ grupoId }: { grupoId: number }) {
  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const grupo = (grupos.data ?? []).find((item) => item.grupo_id === grupoId)

  return <TutoriaContenido grupoId={grupoId} aulaId={grupo?.aula_id ?? 0} aula={grupo?.aula ?? ''} />
}

function TutoriaContenido({ grupoId, aulaId, aula }: { grupoId: number; aulaId: number; aula: string }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [editandoPta, setEditandoPta] = useState(false)
  const [pta, setPta] = useState({
    diagnostico: '',
    objetivos: '',
    actividades: '',
    cronograma: '',
    estado: 'borrador',
  })
  const [registro, setRegistro] = useState<{
    id?: number
    fecha: string
    tipo: string
    estudiante_id: string
    tema: string
    descripcion: string
  } | null>(null)
  const [citacion, setCitacion] = useState<{
    id?: number
    estudiante_id: string
    fecha: string
    hora: string
    lugar: string
    motivo: string
  } | null>(null)

  const ptaQuery = useQuery({
    queryKey: ['docente', 'tutoria-pta', aulaId],
    queryFn: () => docenteApi.tutoriaPta(aulaId),
    enabled: aulaId > 0,
  })
  const registros = useQuery({
    queryKey: ['docente', 'tutoria-registros', aulaId],
    queryFn: () => docenteApi.tutoriaRegistros(aulaId),
    enabled: aulaId > 0,
  })
  const citaciones = useQuery({
    queryKey: ['docente', 'citaciones', aulaId],
    queryFn: () => docenteApi.citaciones(aulaId),
    enabled: aulaId > 0,
  })
  const roster = useQuery({
    queryKey: ['docente', 'roster', grupoId],
    queryFn: () => docenteApi.roster(grupoId),
    enabled: registro !== null || citacion !== null,
  })

  const guardarPta = useMutation({
    mutationFn: () => docenteApi.tutoriaPtaGuardar({ aula_id: aulaId, ...pta }),
    onSuccess: () => {
      setEditandoPta(false)
      setMensaje('Plan Tutorial guardado correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar el Plan Tutorial.')),
  })

  const guardarRegistro = useMutation({
    mutationFn: () =>
      docenteApi.tutoriaRegistroGuardar({
        id: registro?.id,
        aula_id: aulaId,
        fecha: registro?.fecha ?? '',
        tipo: registro?.tipo ?? 'grupal',
        estudiante_id: registro?.estudiante_id ? Number(registro.estudiante_id) : null,
        tema: registro?.tema ?? '',
        descripcion: registro?.descripcion || null,
      }),
    onSuccess: () => {
      setRegistro(null)
      setMensaje('Registro guardado correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'tutoria-registros'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar el registro.')),
  })

  const guardarCitacion = useMutation({
    mutationFn: () =>
      docenteApi.citacionGuardar({
        id: citacion?.id,
        aula_id: aulaId,
        estudiante_id: Number(citacion?.estudiante_id ?? 0),
        fecha: citacion?.fecha ?? '',
        hora: citacion?.hora || null,
        lugar: citacion?.lugar || null,
        motivo: citacion?.motivo ?? '',
      }),
    onSuccess: () => {
      setCitacion(null)
      setMensaje('Citación guardada correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'citaciones'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar la citación.')),
  })

  const cambiarEstadoCitacion = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: string }) =>
      docenteApi.citacionEstado(id, estado),
    onSuccess: () => {
      setMensaje('Estado de la citación actualizado.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'citaciones'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo actualizar la citación.')),
  })

  const columnasRegistros: DataTableColumn<RegistroTutoria>[] = [
    { key: 'fecha', label: 'Fecha', render: (fila) => <span className="font-medium text-gray-900">{fila.fecha}</span> },
    { key: 'tipo', label: 'Tipo', render: (fila) => <Badge>{fila.tipo}</Badge> },
    {
      key: 'estudiante',
      label: 'Estudiante',
      render: (fila) => fila.nombre_completo ?? 'Todo el grupo',
    },
    { key: 'tema', label: 'Tema', render: (fila) => fila.tema },
    { key: 'descripcion', label: 'Descripción', render: (fila) => fila.descripcion ?? '—' },
  ]

  const columnasCitaciones: DataTableColumn<Citacion>[] = [
    {
      key: 'nombre',
      label: 'Estudiante',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre_completo}</span>,
    },
    { key: 'fecha', label: 'Fecha', render: (fila) => fila.fecha },
    { key: 'hora', label: 'Hora', render: (fila) => fila.hora ?? '—' },
    { key: 'lugar', label: 'Lugar', render: (fila) => fila.lugar ?? '—' },
    { key: 'motivo', label: 'Motivo', render: (fila) => fila.motivo },
    {
      key: 'estado',
      label: 'Estado',
      render: (fila) => (
        <Badge tone={fila.estado === 'realizada' ? 'solid' : 'neutral'}>{fila.estado}</Badge>
      ),
    },
    {
      key: 'acciones',
      label: 'Acción',
      render: (fila) => (
        <div className="flex gap-2">
          {fila.estado === 'pendiente' && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => cambiarEstadoCitacion.mutate({ id: fila.citacion_id, estado: 'realizada' })}
              >
                Realizada
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => cambiarEstadoCitacion.mutate({ id: fila.citacion_id, estado: 'cancelada' })}
              >
                Cancelar
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      {mensaje && (
        <div className="mb-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
          {mensaje}
        </div>
      )}

      <QueryState queries={[ptaQuery]}>
        <Card>
          <div className="flex items-center justify-between gap-2 border-b border-gray-100 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Plan Tutorial</h2>
              <p className="mt-0.5 text-xs text-gray-600">Sección {aula}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setEditandoPta((valor) => !valor)}>
              <PencilSimple size={16} />
              {editandoPta ? 'Cerrar' : 'Editar'}
            </Button>
          </div>
          <div className="p-4">
          {editandoPta ? (
            <div className="grid gap-3">
              <TextArea
                label="Diagnóstico"
                value={pta.diagnostico}
                onChange={(valor) => setPta((prev) => ({ ...prev, diagnostico: valor }))}
              />
              <TextArea
                label="Objetivos"
                value={pta.objetivos}
                onChange={(valor) => setPta((prev) => ({ ...prev, objetivos: valor }))}
              />
              <TextArea
                label="Actividades"
                value={pta.actividades}
                onChange={(valor) => setPta((prev) => ({ ...prev, actividades: valor }))}
              />
              <TextArea
                label="Cronograma"
                value={pta.cronograma}
                onChange={(valor) => setPta((prev) => ({ ...prev, cronograma: valor }))}
              />
              <div className="flex gap-2">
                <Button size="sm" loading={guardarPta.isPending} onClick={() => guardarPta.mutate()}>
                  Guardar Plan Tutorial
                </Button>
              </div>
            </div>
          ) : ptaQuery.data?.pta ? (
            <dl className="grid gap-3 sm:grid-cols-2">
              <Dato etiqueta="Diagnóstico" valor={ptaQuery.data.pta.diagnostico} />
              <Dato etiqueta="Objetivos" valor={ptaQuery.data.pta.objetivos} />
              <Dato etiqueta="Actividades" valor={ptaQuery.data.pta.actividades} />
              <Dato etiqueta="Cronograma" valor={ptaQuery.data.pta.cronograma} />
            </dl>
          ) : (
            <EmptyState
              title="Sin Plan Tutorial"
              description="Todavía no has creado el Plan Tutorial de esta sección."
            />
          )}
          </div>
        </Card>
      </QueryState>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Registros de tutoría</h2>
          <Button
            size="sm"
            onClick={() =>
              setRegistro({
                fecha: new Date().toISOString().slice(0, 10),
                tipo: 'grupal',
                estudiante_id: '',
                tema: '',
                descripcion: '',
              })
            }
          >
            <Plus size={16} />
            Nuevo registro
          </Button>
        </div>
        <QueryState queries={[registros]}>
          <div className="contents">
            <DataTable
              columns={columnasRegistros}
              rows={registros.data ?? []}
              rowKey={(fila) => String(fila.registro_id)}
              loading={registros.isLoading}
              emptyTitle="Sin registros de tutoría"
              emptyDescription="Aún no has registrado seguimientos de esta sección."
            />
          </div>
        </QueryState>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Citaciones a familias</h2>
          <Button
            size="sm"
            onClick={() =>
              setCitacion({
                estudiante_id: '',
                fecha: new Date().toISOString().slice(0, 10),
                hora: '',
                lugar: '',
                motivo: '',
              })
            }
          >
            <Plus size={16} />
            Nueva citación
          </Button>
        </div>
        <QueryState queries={[citaciones]}>
          <div className="contents">
            <DataTable
              columns={columnasCitaciones}
              rows={citaciones.data ?? []}
              rowKey={(fila) => String(fila.citacion_id)}
              loading={citaciones.isLoading}
              emptyTitle="Sin citaciones"
              emptyDescription="Todavía no has citado a ninguna familia."
            />
          </div>
        </QueryState>
      </div>

      <Modal
        open={registro !== null}
        title={registro?.id ? 'Editar registro de tutoría' : 'Nuevo registro de tutoría'}
        onClose={() => setRegistro(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRegistro(null)}>
              Cancelar
            </Button>
            <Button loading={guardarRegistro.isPending} onClick={() => guardarRegistro.mutate()}>
              Guardar
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          <Input
            label="Fecha"
            type="date"
            value={registro?.fecha ?? ''}
            onChange={(evento) =>
              setRegistro((prev) => (prev ? { ...prev, fecha: evento.target.value } : prev))
            }
          />
          <Select
            label="Tipo"
            value={registro?.tipo ?? 'grupal'}
            onChange={(evento) =>
              setRegistro((prev) => (prev ? { ...prev, tipo: evento.target.value } : prev))
            }
            options={[
              { value: 'grupal', label: 'Grupal (toda la sección)' },
              { value: 'individual', label: 'Individual (un estudiante)' },
            ]}
          />
          {registro?.tipo === 'individual' && (
            <Select
              label="Estudiante"
              value={registro.estudiante_id}
              onChange={(evento) =>
                setRegistro((prev) => (prev ? { ...prev, estudiante_id: evento.target.value } : prev))
              }
              options={[
                { value: '', label: 'Seleccione estudiante' },
                ...(roster.data?.estudiantes ?? []).map((estudiante) => ({
                  value: String(estudiante.estudiante_id),
                  label: estudiante.nombre_completo,
                })),
              ]}
            />
          )}
          <Input
            label="Tema"
            value={registro?.tema ?? ''}
            onChange={(evento) =>
              setRegistro((prev) => (prev ? { ...prev, tema: evento.target.value } : prev))
            }
          />
          <TextArea
            label="Descripción"
            value={registro?.descripcion ?? ''}
            onChange={(valor) =>
              setRegistro((prev) => (prev ? { ...prev, descripcion: valor } : prev))
            }
          />
        </div>
      </Modal>

      <Modal
        open={citacion !== null}
        title={citacion?.id ? 'Editar citación' : 'Nueva citación'}
        onClose={() => setCitacion(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCitacion(null)}>
              Cancelar
            </Button>
            <Button loading={guardarCitacion.isPending} onClick={() => guardarCitacion.mutate()}>
              Guardar
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          <Select
            label="Estudiante"
            value={citacion?.estudiante_id ?? ''}
            onChange={(evento) =>
              setCitacion((prev) => (prev ? { ...prev, estudiante_id: evento.target.value } : prev))
            }
            options={[
              { value: '', label: 'Seleccione estudiante' },
              ...(roster.data?.estudiantes ?? []).map((estudiante) => ({
                value: String(estudiante.estudiante_id),
                label: estudiante.nombre_completo,
              })),
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Fecha"
              type="date"
              value={citacion?.fecha ?? ''}
              onChange={(evento) =>
                setCitacion((prev) => (prev ? { ...prev, fecha: evento.target.value } : prev))
              }
            />
            <Input
              label="Hora"
              type="time"
              value={citacion?.hora ?? ''}
              onChange={(evento) =>
                setCitacion((prev) => (prev ? { ...prev, hora: evento.target.value } : prev))
              }
            />
          </div>
          <Input
            label="Lugar"
            value={citacion?.lugar ?? ''}
            onChange={(evento) =>
              setCitacion((prev) => (prev ? { ...prev, lugar: evento.target.value } : prev))
            }
          />
          <TextArea
            label="Motivo"
            value={citacion?.motivo ?? ''}
            onChange={(valor) => setCitacion((prev) => (prev ? { ...prev, motivo: valor } : prev))}
          />
        </div>
      </Modal>
    </div>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string | null }) {
  return (
    <div>
      <dt className="text-xs text-gray-600">{etiqueta}</dt>
      <dd className="mt-0.5 text-sm text-gray-900">{valor || '—'}</dd>
    </div>
  )
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (valor: string) => void
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <textarea
        rows={3}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
        value={value}
        onChange={(evento) => onChange(evento.target.value)}
      />
    </div>
  )
}
