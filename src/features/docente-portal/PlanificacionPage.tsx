import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PencilSimple, Plus, X } from '@phosphor-icons/react'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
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
  CurriculoCompetencia,
  CurriculoDocente,
  ProgramacionAnualItem,
  SesionClaseItem,
} from '@/features/shared/api'
import { usePestanaDocente } from './pestana'

const PESTANAS = ['que-seneno', 'plan-anio', 'clases'] as const

/** Planificación: qué enseño, plan del año y clases. */
export function PlanificacionPage() {
  const [params, setParams] = useSearchParams()
  const [pestana] = usePestanaDocente(PESTANAS, 'que-seneno')
  const grupoId = Number(params.get('grupo')) || 0

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const grupo = (grupos.data ?? []).find((item) => item.grupo_id === grupoId)

  return (
    <QueryState queries={[grupos]}>
      <div>
        <PageHeader
          title="Programación de sesiones"
          description={
            grupo
              ? [grupo.area_curricular, grupo.curso, grupo.aula].filter(Boolean).join(' · ')
              : 'Selecciona el curso y la sección que tienes asignados.'
          }
          action={
            (grupos.data ?? []).length > 0 ? (
              <Select
                label="Curso y sección"
                labelHidden
                value={grupo ? String(grupoId) : ''}
                onChange={(evento) => {
                  const siguiente = new URLSearchParams(params)
                  if (evento.target.value) siguiente.set('grupo', evento.target.value)
                  else siguiente.delete('grupo')
                  setParams(siguiente)
                }}
                options={[
                  { value: '', label: 'Elige curso y sección' },
                  ...(grupos.data ?? []).map((item) => ({
                    value: String(item.grupo_id),
                    label: [
                      item.area_curricular,
                      item.curso,
                      item.aula,
                    ].filter(Boolean).join(' · '),
                  })),
                ]}
                containerClassName="w-full sm:w-64"
              />
            ) : undefined
          }
        />

        {!grupo ? (
          <EmptyState
            title={(grupos.data ?? []).length === 0 ? 'Sin cursos asignados' : 'Elige curso y sección'}
            description={
              (grupos.data ?? []).length === 0
                ? 'No tienes asignaciones docentes disponibles para planificar.'
                : 'La planificación se organiza por curso y sección asignados.'
            }
          />
        ) : (
          <>
            {pestana === 'que-seneno' ? (
              <QueEnsena key={grupoId} grupoId={grupoId} />
            ) : pestana === 'plan-anio' ? (
              <PlanDelAnio key={grupoId} grupoId={grupoId} />
            ) : (
              <Clases key={grupoId} grupoId={grupoId} />
            )}
          </>
        )}
      </div>
    </QueryState>
  )
}

/** Qué enseño: árbol de solo lectura Nivel → Grado → Área → Competencia. */
export function QueEnsena({ grupoId }: { grupoId: number }) {
  const curriculo = useQuery({
    queryKey: ['docente', 'curriculo', grupoId],
    queryFn: () => docenteApi.curriculo(grupoId),
  })

  const datos = curriculo.data
  const grados = (datos?.niveles ?? []).flatMap((nivel) => nivel.ciclos.flatMap((ciclo) => ciclo.grados))
  const competenciasDeArea = grados.flatMap((grado) =>
    grado.areas.flatMap((area) => area.competencias),
  )

  return (
    <QueryState queries={[curriculo]}>
      <div className="mb-4 max-w-prose">
        <p className="text-sm text-gray-700">
          {datos?.grado ? (
            <>
              <strong className="font-semibold text-gray-900">{datos.grado}</strong>
              {datos.ciclo && <> · ciclo {datos.ciclo}</>}
              {datos.area_curricular && <> · {datos.area_curricular}</>}
            </>
          ) : (
            'Sin sección seleccionada'
          )}
        </p>
        <p className="mt-1 text-xs text-gray-600">
          Catálogo CNEB de solo lectura: la malla la fija el Ministerio, no la edita el docente.
        </p>
      </div>

      {datos?.grupo_id && !datos.area_curricular_configurada && (
        <p className="mb-4 text-sm text-gray-700">
          Este curso no tiene un área CNEB válida asociada. Coordinación debe configurarla en Cursos.
        </p>
      )}

      {datos?.grupo_id &&
        datos.area_curricular_configurada &&
        competenciasDeArea.length === 0 && (
          <p className="mb-4 text-sm text-gray-700">
            El área está asociada, pero todavía no tiene competencias CNEB cargadas.
          </p>
        )}

      {grados.map((grado) => (
        <section key={grado.grado_id} className="mb-6">
          {grado.areas.map((area) => (
            <BloqueArea key={area.area_curricular_id} titulo={area.nombre} competencias={area.competencias} />
          ))}
        </section>
      ))}

      {(datos?.competencias_transversales ?? []).length > 0 && (
        <BloqueArea
          titulo="Competencias transversales"
          competencias={datos?.competencias_transversales ?? []}
        />
      )}
      {(datos?.competencias_institucionales ?? []).length > 0 && (
        <BloqueArea
          titulo="Competencias institucionales"
          competencias={datos?.competencias_institucionales ?? []}
        />
      )}
    </QueryState>
  )
}

function competenciasCurriculares(datos?: CurriculoDocente): CurriculoCompetencia[] {
  const competenciasArea = (datos?.niveles ?? []).flatMap((nivel) =>
    nivel.ciclos.flatMap((ciclo) =>
      ciclo.grados.flatMap((grado) => grado.areas.flatMap((area) => area.competencias)),
    ),
  )
  const porId = new Map<number, CurriculoCompetencia>()

  for (const competencia of [
    ...competenciasArea,
    ...(datos?.competencias_institucionales ?? []),
    ...(datos?.competencias_transversales ?? []),
  ]) {
    porId.set(competencia.competencia_id, competencia)
  }

  return [...porId.values()]
}

function BloqueArea({ titulo, competencias }: { titulo: string; competencias: CurriculoCompetencia[] }) {
  if (competencias.length === 0) return null

  return (
    <section className="mb-5">
      <h2 className="mb-2 text-base font-semibold text-gray-900">{titulo}</h2>
      <div className="divide-y divide-gray-100 rounded-lg border border-gray-100 bg-white">
        {competencias.map((competencia) => (
          <div key={competencia.competencia_id} className="px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-900">{competencia.nombre}</span>
              {competencia.es_transversal && <Badge>Transversal</Badge>}
            </div>

            {competencia.capacidades.length === 0 ? (
              <p className="mt-1 text-xs text-gray-600">Sin capacidades registradas.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {competencia.capacidades.map((capacidad) => (
                  <li key={capacidad.capacidad_id} className="pl-3">
                    <span className="text-sm text-gray-800">{capacidad.nombre}</span>
                    {capacidad.estandares.length > 0 && (
                      <p className="mt-0.5 text-xs text-gray-600">
                        <span className="font-medium">Estándar:</span>{' '}
                        {capacidad.estandares.map((estandar) => estandar.nombre).join(' · ')}
                      </p>
                    )}
                    {capacidad.desempenos.length > 0 && (
                      <p className="mt-0.5 text-xs text-gray-600">
                        <span className="font-medium">Desempeño:</span>{' '}
                        {capacidad.desempenos.map((desempeno) => desempeno.nombre).join(' · ')}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

/** Plan del año: competencias previstas para el año escolar. */
export function PlanDelAnio({ grupoId }: { grupoId: number }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [competenciaId, setCompetenciaId] = useState('')
  const [periodoId, setPeriodoId] = useState('')

  const plan = useQuery({
    queryKey: ['docente', 'programacion-anual', grupoId],
    queryFn: () => docenteApi.programacionAnual(grupoId),
  })
  const curriculo = useQuery({
    queryKey: ['docente', 'curriculo', grupoId],
    queryFn: () => docenteApi.curriculo(grupoId),
  })
  const periodos = useQuery({ queryKey: ['docente', 'periodos'], queryFn: docenteApi.periodos })

  const disponibles = competenciasCurriculares(curriculo.data)

  const guardar = useMutation({
    mutationFn: (items: Array<{ competencia_id: number; periodo_previsto: number | null }>) =>
      docenteApi.programacionAnualGuardar(grupoId, items),
    onSuccess: () => {
      setMensaje('Plan del año guardado correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'programacion-anual'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar el plan del año.')),
  })

  function agregar() {
    const id = Number(competenciaId)
    if (!id) return
    const existentes = plan.data ?? []
    if (existentes.some((fila) => fila.competencia_id === id)) {
      setMensaje('Esa competencia ya está en el plan del año.')
      return
    }
    guardar.mutate([
      ...existentes.map((fila) => ({
        competencia_id: fila.competencia_id,
        periodo_previsto: fila.periodo_previsto,
      })),
      { competencia_id: id, periodo_previsto: periodoId ? Number(periodoId) : null },
    ])
    setCompetenciaId('')
    setPeriodoId('')
  }

  function quitar(fila: ProgramacionAnualItem) {
    guardar.mutate(
      (plan.data ?? [])
        .filter((item) => item.programacion_id !== fila.programacion_id)
        .map((item) => ({
          competencia_id: item.competencia_id,
          periodo_previsto: item.periodo_previsto,
        })),
    )
  }

  const columnas: DataTableColumn<ProgramacionAnualItem>[] = [
    {
      key: 'orden',
      label: '#',
      numeric: true,
      render: (fila) => {
        const indice =
          plan.data?.findIndex((item) => item.programacion_id === fila.programacion_id) ?? -1
        return String(indice + 1)
      },
    },
    {
      key: 'competencia',
      label: 'Competencia',
      render: (fila) => <span className="font-medium text-gray-900">{fila.competencia}</span>,
    },
    { key: 'periodo', label: 'Periodo previsto', render: (fila) => fila.periodo ?? '—' },
    { key: 'estado', label: 'Estado', render: (fila) => <Badge>{fila.estado}</Badge> },
  ]

  return (
    <div>
      {mensaje && (
        <div className="mb-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
          {mensaje}
        </div>
      )}

      <div className="mb-3 flex flex-wrap items-end gap-3">
        <Select
          label="Competencia"
          containerClassName="w-72"
          value={competenciaId}
          onChange={(evento) => setCompetenciaId(evento.target.value)}
          options={[
            { value: '', label: 'Seleccione competencia' },
            ...disponibles.map((competencia) => ({
              value: String(competencia.competencia_id),
              label: competencia.nombre,
            })),
          ]}
        />
        <Select
          label="Periodo previsto"
          containerClassName="w-48"
          value={periodoId}
          onChange={(evento) => setPeriodoId(evento.target.value)}
          options={[
            { value: '', label: 'Sin definir' },
            ...(periodos.data ?? []).map((periodo) => ({
              value: String(periodo.periodo_id),
              label: periodo.nombre,
            })),
          ]}
        />
        <Button size="sm" onClick={agregar} disabled={!competenciaId}>
          <Plus size={16} />
          Agregar
        </Button>
      </div>

      <QueryState queries={[plan, curriculo, periodos]}>
        <DataTable
          columns={columnas}
          rows={plan.data ?? []}
          rowKey={(fila) => String(fila.programacion_id)}
          emptyTitle="Sin plan del año"
          emptyDescription="Aún no has previsto competencias para este año escolar."
          rowActions={(fila) => (
            <ActionButton label="Quitar del plan" onClick={() => quitar(fila)}>
              <X size={16} />
            </ActionButton>
          )}
        />
      </QueryState>
    </div>
  )
}

/** Clases: propósito, secuencia didáctica y estrategias. */
export function Clases({ grupoId }: { grupoId: number }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [editor, setEditor] = useState<SesionForm | null>(null)

  const sesiones = useQuery({
    queryKey: ['docente', 'sesiones', grupoId],
    queryFn: () => docenteApi.sesiones(grupoId),
  })
  const periodos = useQuery({ queryKey: ['docente', 'periodos'], queryFn: docenteApi.periodos })

  const guardar = useMutation({
    mutationFn: () =>
      docenteApi.sesionGuardar({
        ...(editor as SesionForm),
        grupo_id: grupoId,
        orden: editor?.orden ?? undefined,
      }),
    onSuccess: () => {
      setEditor(null)
      setMensaje('Clase guardada correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'sesiones'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar la clase.')),
  })

  const columnas: DataTableColumn<SesionClaseItem>[] = [
    { key: 'fecha', label: 'Fecha', render: (fila) => fila.fecha_sesion ?? '—' },
    {
      key: 'titulo',
      label: 'Clase',
      render: (fila) => <span className="font-medium text-gray-900">{fila.titulo ?? '—'}</span>,
    },
    { key: 'periodo', label: 'Periodo', render: (fila) => fila.periodo ?? '—' },
    { key: 'estado', label: 'Estado', render: (fila) => <Badge>{fila.estado}</Badge> },
  ]

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        {mensaje ? (
          <span className="text-sm text-gray-700">{mensaje}</span>
        ) : (
          <span className="text-xs text-gray-600">
            Cada clase guarda propósito, secuencia didáctica, estrategias y evaluación.
          </span>
        )}
        <Button
          size="sm"
          onClick={() =>
            setEditor({
              titulo: '',
              descripcion: '',
              proposito: '',
              secuencia_didactica: '',
              estrategias: '',
              evaluacion: '',
              fecha_sesion: '',
              periodo_id: null,
              bimestre: null,
              orden: null,
              estado: 'borrador',
            })
          }
        >
          <Plus size={16} />
          Nueva clase
        </Button>
      </div>

      <QueryState queries={[sesiones]}>
        <DataTable
          columns={columnas}
          rows={sesiones.data ?? []}
          rowKey={(fila) => String(fila.sesion_id)}
          emptyTitle="Sin clases planificadas"
          emptyDescription="Todavía no has registrado clases para esta sección."
          rowActions={(fila) => (
            <ActionButton
              label="Editar clase"
              onClick={() =>
                setEditor({
                  id: fila.sesion_id,
                  titulo: fila.titulo ?? '',
                  descripcion: fila.descripcion ?? '',
                  proposito: fila.proposito ?? '',
                  secuencia_didactica: fila.secuencia_didactica ?? '',
                  estrategias: fila.estrategias ?? '',
                  evaluacion: fila.evaluacion ?? '',
                  fecha_sesion: fila.fecha_sesion ?? '',
                  periodo_id: fila.periodo_id,
                  bimestre: fila.bimestre,
                  orden: fila.orden,
                  estado: fila.estado,
                })
              }
            >
              <PencilSimple size={16} />
            </ActionButton>
          )}
        />
      </QueryState>

      <Modal
        open={editor !== null}
        title={editor?.id ? 'Editar clase' : 'Nueva clase'}
        onClose={() => setEditor(null)}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditor(null)}>
              Cancelar
            </Button>
            <Button size="sm" loading={guardar.isPending} onClick={() => guardar.mutate()}>
              Guardar
            </Button>
          </>
        }
      >
        {editor && (
          <div className="grid gap-3">
            <Input
              label="Título"
              value={editor.titulo}
              onChange={(evento) => setEditor({ ...editor, titulo: evento.target.value })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label="Periodo"
                value={editor.periodo_id ?? ''}
                onChange={(evento) =>
                  setEditor({
                    ...editor,
                    periodo_id: evento.target.value ? Number(evento.target.value) : null,
                  })
                }
                options={[
                  { value: '', label: 'Sin definir' },
                  ...(periodos.data ?? []).map((periodo) => ({
                    value: String(periodo.periodo_id),
                    label: periodo.nombre,
                  })),
                ]}
              />
              <Input
                label="Fecha"
                type="date"
                value={editor.fecha_sesion}
                onChange={(evento) => setEditor({ ...editor, fecha_sesion: evento.target.value })}
              />
            </div>
            <Texto
              label="Propósito"
              valor={editor.proposito}
              onChange={(valor) => setEditor({ ...editor, proposito: valor })}
            />
            <Texto
              label="Secuencia didáctica"
              valor={editor.secuencia_didactica}
              onChange={(valor) => setEditor({ ...editor, secuencia_didactica: valor })}
            />
            <Texto
              label="Estrategias"
              valor={editor.estrategias}
              onChange={(valor) => setEditor({ ...editor, estrategias: valor })}
            />
            <Texto
              label="Evaluación"
              valor={editor.evaluacion}
              onChange={(valor) => setEditor({ ...editor, evaluacion: valor })}
            />
            <Texto
              label="Descripción"
              valor={editor.descripcion}
              onChange={(valor) => setEditor({ ...editor, descripcion: valor })}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}

interface SesionForm {
  id?: number
  titulo: string
  descripcion: string
  proposito: string
  secuencia_didactica: string
  estrategias: string
  evaluacion: string
  fecha_sesion: string
  periodo_id: number | null
  bimestre: number | null
  orden: number | null
  estado: string
}

function Texto({
  label,
  valor,
  onChange,
}: {
  label: string
  valor: string
  onChange: (valor: string) => void
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <textarea
        rows={2}
        className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
        value={valor}
        onChange={(evento) => onChange(evento.target.value)}
      />
    </div>
  )
}
