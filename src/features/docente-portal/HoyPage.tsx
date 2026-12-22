import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { QueryState } from '@/features/shared/QueryState'
import { formatDate } from '@/lib/format'
import { docenteApi, horaCorta } from '@/features/shared/api'
import type { AvisoInasistencia, PeriodoCerrado, SesionHoy } from '@/features/shared/api'
import { usePestanaDocente } from './pestana'

const PESTANAS = ['sesiones', 'pendientes', 'alertas'] as const

const TABS = [
  { id: 'sesiones', label: 'Sesiones de hoy' },
  { id: 'pendientes', label: 'Pendientes' },
  { id: 'alertas', label: 'Alertas' },
]

/** Hoy: primacía de lo que ocurre hoy, con las 3 pestañas del spec. */
export function HoyPage() {
  const navigate = useNavigate()
  const [pestana, cambiarPestana] = usePestanaDocente(PESTANAS, 'sesiones')
  const inicio = useQuery({ queryKey: ['docente', 'inicio'], queryFn: docenteApi.inicio })

  const datos = inicio.data

  const columnasSesiones: DataTableColumn<SesionHoy>[] = [
    {
      key: 'hora',
      label: 'Hora',
      render: (sesion) => `${horaCorta(sesion.hora_inicio)} – ${horaCorta(sesion.hora_fin)}`,
    },
    {
      key: 'curso',
      label: 'Curso',
      render: (sesion) => <span className="font-medium text-gray-900">{sesion.curso}</span>,
    },
    { key: 'grupo', label: 'Grupo', render: (sesion) => sesion.grupo },
    { key: 'aula', label: 'Aula', render: (sesion) => sesion.aula },
    {
      key: 'estado',
      label: 'Asistencia',
      render: (sesion) => (
        <Badge tone={sesion.asistencia_registrada ? 'solid' : 'neutral'}>
          {sesion.asistencia_registrada ? 'Registrada' : 'Pendiente'}
        </Badge>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Hoy"
        description={
          datos
            ? `${formatDate(datos.fecha)} · Año lectivo ${datos.anio_lectivo}`
            : 'Sesiones y pendientes del día'
        }
      />
      <TabNavigation items={TABS} activeId={pestana} label="Hoy" onSelect={cambiarPestana} />

      <QueryState queries={[inicio]}>
        {pestana === 'sesiones' && (
          <DataTable
            columns={columnasSesiones}
            rows={datos?.sesiones_hoy ?? []}
            rowKey={(sesion) => String(sesion.horario_detalle_id)}
            emptyTitle="Sin sesiones hoy"
            emptyDescription="No tienes bloques de horario asignados para este día."
            rowActions={(sesion) =>
              sesion.asistencia_registrada ? null : (
                <ActionButton
                  label="Registrar asistencia"
                  onClick={() =>
                    navigate(
                      `/docente/grupos?grupo=${sesion.grupo_id}&docenteTab=asistencia&asistenciaTab=lista&detalle=${sesion.horario_detalle_id}`,
                    )
                  }
                >
                  <ArrowRight size={16} />
                </ActionButton>
              )
            }
          />
        )}

        {pestana === 'pendientes' && <Pendientes />}
        {pestana === 'alertas' && <Alertas />}
      </QueryState>
    </div>
  )
}

interface PendienteFila {
  id: string
  concepto: string
  cantidad: number
  destino: string
  etiqueta: string
}

/** Pendientes: todo lo que todavía exige una acción del docente hoy. */
function Pendientes() {
  const navigate = useNavigate()
  const inicio = useQuery({ queryKey: ['docente', 'inicio'], queryFn: docenteApi.inicio })
  const avisos = useQuery({ queryKey: ['docente', 'asistencia-avisos'], queryFn: docenteApi.asistenciaAvisos })

  const datos = inicio.data
  const avisosPendientes = (avisos.data ?? []).filter((aviso) => aviso.estado !== 'derivado')

  const filas: PendienteFila[] = [
    {
      id: 'asistencia',
      concepto: 'Sesiones de hoy sin asistencia',
      cantidad: datos?.asistencia_pendiente ?? 0,
      destino: '/docente/grupos',
      etiqueta: 'Registrar',
    },
    {
      id: 'entregas',
      concepto: 'Entregas por revisar',
      cantidad: datos?.entregas_por_revisar ?? 0,
      destino: '',
      etiqueta: '',
    },
    {
      id: 'avisos',
      concepto: 'Estudiantes con inasistencia prolongada',
      cantidad: avisosPendientes.length,
      destino: '/docente/grupos',
      etiqueta: 'Revisar',
    },
  ]

  const columnas: DataTableColumn<PendienteFila>[] = [
    {
      key: 'concepto',
      label: 'Pendiente',
      render: (fila) => <span className="font-medium text-gray-900">{fila.concepto}</span>,
    },
    { key: 'cantidad', label: 'Cantidad', numeric: true, render: (fila) => String(fila.cantidad) },
    {
      key: 'estado',
      label: 'Estado',
      render: (fila) => (
        <Badge tone={fila.cantidad > 0 ? 'solid' : 'neutral'}>
          {fila.cantidad > 0 ? 'Por atender' : 'Al día'}
        </Badge>
      ),
    },
  ]

  return (
    <DataTable
      columns={columnas}
      rows={filas}
      rowKey={(fila) => fila.id}
      emptyTitle="Sin pendientes"
      rowActions={(fila) =>
        fila.destino && fila.cantidad > 0 ? (
          <ActionButton label={fila.etiqueta} onClick={() => navigate(fila.destino)}>
            <ArrowRight size={16} />
          </ActionButton>
        ) : null
      }
    />
  )
}

/** Alertas: periodos por cerrar, avisos de Dirección y notificaciones. */
function Alertas() {
  const navigate = useNavigate()
  const inicio = useQuery({ queryKey: ['docente', 'inicio'], queryFn: docenteApi.inicio })
  const avisos = useQuery({ queryKey: ['docente', 'asistencia-avisos'], queryFn: docenteApi.asistenciaAvisos })

  const datos = inicio.data
  const periodos = datos?.periodos_por_cerrar ?? []
  const notificaciones = datos?.avisos ?? []
  const inasistencia = avisos.data ?? []

  if (periodos.length === 0 && notificaciones.length === 0 && inasistencia.length === 0) {
    return (
      <EmptyState
        title="Sin alertas"
        description="No tienes periodos por cerrar ni avisos de Dirección pendientes."
      />
    )
  }

  const columnasPeriodos: DataTableColumn<PeriodoCerrado>[] = [
    {
      key: 'nombre',
      label: 'Periodo',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre}</span>,
    },
    { key: 'fecha_fin', label: 'Cerró el', render: (fila) => fila.fecha_fin ?? '—' },
  ]

  const columnasInasistencia: DataTableColumn<AvisoInasistencia>[] = [
    {
      key: 'nombre',
      label: 'Estudiante',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre_completo}</span>,
    },
    { key: 'aula', label: 'Aula', render: (fila) => fila.aula },
    {
      key: 'dias',
      label: 'Días sin asistir',
      numeric: true,
      render: (fila) => <span className="tabular-nums">{fila.dias_consecutivos}</span>,
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (fila) => (
        <Badge tone={fila.estado === 'derivado' ? 'solid' : 'neutral'}>
          {fila.estado === 'derivado' ? 'Derivado' : 'Pendiente'}
        </Badge>
      ),
    },
  ]

  return (
    <div>
      {inasistencia.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-base font-semibold text-gray-900">Inasistencia prolongada</h2>
          <DataTable
            columns={columnasInasistencia}
            rows={inasistencia}
            rowKey={(fila) => String(fila.aviso_id)}
            emptyTitle="Sin inasistencia prolongada"
          />
        </section>
      )}

      {periodos.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2 text-base font-semibold text-gray-900">Periodos por cerrar</h2>
          <DataTable
            columns={columnasPeriodos}
            rows={periodos}
            rowKey={(fila) => String(fila.periodo_id)}
            emptyTitle="Sin periodos por cerrar"
            rowActions={() => (
              <ActionButton
                label="Ir a Mis Secciones"
                onClick={() => navigate('/docente/grupos')}
              >
                <ArrowRight size={16} />
              </ActionButton>
            )}
          />
        </section>
      )}

      <section>
        <h2 className="mb-2 text-base font-semibold text-gray-900">Avisos recientes</h2>
        {notificaciones.length === 0 ? (
          <EmptyState
            title="Sin avisos"
            description="Dirección no te ha enviado avisos recientes."
          />
        ) : (
          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100 bg-white">
            {notificaciones.map((aviso, indice) => (
              <li key={`${aviso.titulo}-${indice}`} className="px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-gray-900">{aviso.titulo}</span>
                  <span className="text-xs text-gray-600 tabular-nums">{aviso.fecha}</span>
                </div>
                <p className="mt-1 text-sm text-gray-700">{aviso.mensaje}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
