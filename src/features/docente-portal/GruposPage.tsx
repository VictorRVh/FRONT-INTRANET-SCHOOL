import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Eye, CheckSquare } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { QueryState } from '@/features/shared/QueryState'
import { docenteApi, horaCorta } from '@/features/shared/api'
import type { DetalleHorario, EstudianteRoster, GrupoDocente, NotaDocente } from '@/features/shared/api'

type Pestana = 'estudiantes' | 'horario' | 'notas'

const PESTANAS: Array<{ id: Pestana; label: string }> = [
  { id: 'estudiantes', label: 'Estudiantes' },
  { id: 'horario', label: 'Horario' },
  { id: 'notas', label: 'Notas' },
]

/** Mis grupos: listado propio y detalle con estudiantes, horario y notas. */
export function GruposPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const grupoId = Number(params.get('grupo')) || 0
  const pestana = (params.get('tab') as Pestana) || 'estudiantes'

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })

  if (grupoId > 0) {
    return (
      <DetalleGrupo
        grupoId={grupoId}
        pestana={pestana}
        onCambiarPestana={(id) => setParams({ grupo: String(grupoId), tab: id })}
        onVolver={() => setParams({})}
      />
    )
  }

  const columnas: DataTableColumn<GrupoDocente>[] = [
    { key: 'curso', label: 'Curso', render: (grupo) => <span className="font-medium text-gray-900">{grupo.curso}</span> },
    { key: 'nombre', label: 'Grupo', render: (grupo) => grupo.nombre },
    { key: 'aula', label: 'Aula', render: (grupo) => grupo.aula },
    { key: 'estudiantes', label: 'Estudiantes', numeric: true, render: (grupo) => String(grupo.total_estudiantes) },
    { key: 'sesiones', label: 'Sesiones/sem.', numeric: true, render: (grupo) => String(grupo.sesiones_semana) },
    { key: 'estado', label: 'Estado', render: (grupo) => <Badge tone={grupo.estado === 'activo' ? 'solid' : 'neutral'}>{grupo.estado}</Badge> },
  ]

  return (
    <div>
      <PageHeader title="Mis grupos" description="Grupos asignados a tu cuenta" />
      <QueryState queries={[grupos]}>
        <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
          <DataTable
            columns={columnas}
            rows={grupos.data ?? []}
            rowKey={(grupo) => String(grupo.grupo_id)}
            loading={grupos.isLoading}
            emptyTitle="Sin grupos asignados"
            emptyDescription="La coordinación aún no te ha asignado grupos para este año lectivo."
            rowActions={(grupo) => (
              <>
                <ActionButton
                  label="Ver grupo"
                  onClick={() => setParams({ grupo: String(grupo.grupo_id) })}
                >
                  <Eye size={16} />
                </ActionButton>
                <ActionButton
                  label="Registrar asistencia"
                  onClick={() => navigate(`/docente/asistencia?grupo=${grupo.grupo_id}`)}
                >
                  <CheckSquare size={16} />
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
  pestana: Pestana
  onCambiarPestana: (id: Pestana) => void
  onVolver: () => void
}

function DetalleGrupo({ grupoId, pestana, onCambiarPestana, onVolver }: DetalleGrupoProps) {
  const roster = useQuery({
    queryKey: ['docente', 'roster', grupoId],
    queryFn: () => docenteApi.roster(grupoId),
  })
  const notas = useQuery({
    queryKey: ['docente', 'notas', grupoId],
    queryFn: () => docenteApi.notas(grupoId),
    enabled: pestana === 'notas',
  })
  const horario = useQuery({
    queryKey: ['docente', 'horario'],
    queryFn: docenteApi.horario,
    enabled: pestana === 'horario',
  })

  const grupo = roster.data?.grupo
  const titulo = grupo ? `${grupo.curso} · ${grupo.aula}` : 'Grupo'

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

  const columnasHorario: DataTableColumn<DetalleHorario>[] = [
    { key: 'dia', label: 'Día', render: (fila) => <span className="font-medium text-gray-900">{fila.dia}</span> },
    { key: 'hora', label: 'Hora', render: (fila) => `${horaCorta(fila.hora_inicio)} – ${horaCorta(fila.hora_fin)}` },
    { key: 'bloque', label: 'Bloque', render: (fila) => fila.bloque },
    { key: 'curso', label: 'Curso', render: (fila) => fila.curso },
    { key: 'aula', label: 'Aula', render: (fila) => fila.aula },
  ]

  const columnasNotas: DataTableColumn<NotaDocente>[] = [
    {
      key: 'nombre',
      label: 'Estudiante',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre_completo}</span>,
    },
    { key: 'periodo', label: 'Periodo', render: (fila) => fila.periodo },
    { key: 'promedio', label: 'Promedio', numeric: true, render: (fila) => fila.promedio ?? '—' },
    { key: 'situacion', label: 'Situación', render: (fila) => fila.situacion ?? '—' },
    { key: 'observacion', label: 'Observación', render: (fila) => fila.observacion ?? '—' },
  ]

  return (
    <div>
      <PageHeader
        title={titulo}
        description="Detalle del grupo asignado"
        action={
          <Button variant="secondary" size="sm" onClick={onVolver}>
            <ArrowLeft size={16} weight="bold" />
            Volver
          </Button>
        }
      />

      <div className="mb-4">
        <TabNavigation
          items={PESTANAS}
          activeId={pestana}
          label="Secciones del grupo"
          onSelect={(id) => onCambiarPestana(id as Pestana)}
        />
      </div>

      {pestana === 'estudiantes' && (
        <QueryState queries={[roster]}>
          <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
            <DataTable
              columns={columnasEstudiantes}
              rows={roster.data?.estudiantes ?? []}
              rowKey={(fila) => String(fila.estudiante_id)}
              loading={roster.isLoading}
              emptyTitle="Sin estudiantes"
              emptyDescription="Este aula aún no tiene matrículas activas."
            />
          </div>
        </QueryState>
      )}

      {pestana === 'horario' && (
        <QueryState queries={[horario]}>
          <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
            <DataTable
              columns={columnasHorario}
              rows={(horario.data ?? []).filter((fila) => fila.grupo_id === grupoId)}
              rowKey={(fila) => String(fila.horario_detalle_id)}
              loading={horario.isLoading}
              emptyTitle="Sin sesiones programadas"
              emptyDescription="Este grupo todavía no tiene bloques en el horario."
            />
          </div>
        </QueryState>
      )}

      {pestana === 'notas' && (
        <QueryState queries={[notas]}>
          <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
            <DataTable
              columns={columnasNotas}
              rows={notas.data ?? []}
              rowKey={(fila) => `${fila.estudiante_id}-${fila.periodo}`}
              loading={notas.isLoading}
              emptyTitle="Sin notas registradas"
              emptyDescription="Aún no hay notas cargadas para este grupo."
            />
          </div>
        </QueryState>
      )}
    </div>
  )
}

