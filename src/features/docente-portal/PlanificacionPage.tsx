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
  UnidadDidacticaItem,
} from '@/features/shared/api'
import { usePestanaDocente } from './pestana'

const PESTANAS = ['que-seneno', 'plan-anio', 'unidades', 'clases'] as const

/** Planificación: qué enseño, plan del año, unidades y clases. */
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
          title="Planificación"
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
            ) : pestana === 'unidades' ? (
              <Unidades key={grupoId} grupoId={grupoId} />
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
function QueEnsena({ grupoId }: { grupoId: number }) {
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
function PlanDelAnio({ grupoId }: { grupoId: number }) {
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

/** Unidades didácticas: situaciones significativas y productos. */
function Unidades({ grupoId }: { grupoId: number }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [editor, setEditor] = useState<UnidadForm | null>(null)

  const unidades = useQuery({
    queryKey: ['docente', 'unidades', grupoId],
    queryFn: () => docenteApi.unidades(grupoId),
  })
  const planAnual = useQuery({
    queryKey: ['docente', 'programacion-anual', grupoId],
    queryFn: () => docenteApi.programacionAnual(grupoId),
  })

  const guardar = useMutation({
    mutationFn: () => {
      const { competencias, ...resto } = editor as UnidadForm
      return docenteApi.unidadGuardar({
        ...resto,
        grupo_id: grupoId,
        competencias: competencias.map((competencia_id) => ({ competencia_id })),
      })
    },
    onSuccess: () => {
      setEditor(null)
      setMensaje('Unidad guardada correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'unidades'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar la unidad.')),
  })

  const columnas: DataTableColumn<UnidadDidacticaItem>[] = [
    { key: 'numero', label: '#', numeric: true, render: (fila) => fila.numero ?? '—' },
    {
      key: 'titulo',
      label: 'Unidad',
      render: (fila) => <span className="font-medium text-gray-900">{fila.titulo}</span>,
    },
    { key: 'periodo', label: 'Periodo', render: (fila) => fila.periodo ?? '—' },
    { key: 'sesiones', label: 'Clases', numeric: true, render: (fila) => String(fila.sesiones_count) },
    { key: 'producto', label: 'Producto', render: (fila) => fila.producto ?? '—' },
    { key: 'estado', label: 'Estado', render: (fila) => <Badge>{fila.estado}</Badge> },
  ]

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        {mensaje ? (
          <span className="text-sm text-gray-700">{mensaje}</span>
        ) : (
          <span className="text-xs text-gray-600">
            Una unidad reúne la situación significativa, el producto y la secuencia de clases.
          </span>
        )}
        <Button
          size="sm"
          onClick={() =>
            setEditor({
              titulo: '',
              numero: null,
              periodo_id: null,
              situacion_significativa: '',
              producto: '',
              materiales: '',
              fecha_inicio: '',
              fecha_fin: '',
              estado: 'borrador',
              competencias: [],
            })
          }
        >
          <Plus size={16} />
          Nueva unidad
        </Button>
      </div>

      <QueryState queries={[unidades, planAnual]}>
        <DataTable
          columns={columnas}
          rows={unidades.data ?? []}
          rowKey={(fila) => String(fila.unidad_id)}
          loading={unidades.isLoading}
          emptyTitle="Sin unidades didácticas"
          emptyDescription="Todavía no has creado unidades para esta sección."
          rowActions={(fila) => (
            <ActionButton
              label="Editar unidad"
              onClick={() =>
                setEditor({
                  id: fila.unidad_id,
                  titulo: fila.titulo,
                  numero: fila.numero,
                  periodo_id: fila.periodo_id,
                  situacion_significativa: fila.situacion_significativa ?? '',
                  producto: fila.producto ?? '',
                  materiales: fila.materiales ?? '',
                  fecha_inicio: fila.fecha_inicio ?? '',
                  fecha_fin: fila.fecha_fin ?? '',
                  estado: fila.estado,
                  competencias: fila.competencias.map((item) => item.competencia_id),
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
        title={editor?.id ? 'Editar unidad' : 'Nueva unidad'}
        onClose={() => setEditor(null)}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditor(null)}>
              Cancelar
            </Button>
            <Button
              size="sm"
              loading={guardar.isPending}
              disabled={!editor?.titulo.trim()}
              onClick={() => guardar.mutate()}
            >
              Guardar
            </Button>
          </>
        }
      >
        {editor && (
          <FormularioUnidad
            valor={editor}
            grupoId={grupoId}
            competenciasAnuales={planAnual.data ?? []}
            unidadOriginal={unidades.data?.find((unidad) => unidad.unidad_id === editor.id)}
            onChange={setEditor}
            error={guardar.error ? apiErrorMessage(guardar.error, '') : undefined}
          />
        )}
      </Modal>
    </div>
  )
}

interface UnidadForm {
  id?: number
  titulo: string
  numero: number | null
  periodo_id: number | null
  situacion_significativa: string
  producto: string
  materiales: string
  fecha_inicio: string
  fecha_fin: string
  estado: string
  competencias: number[]
}

function FormularioUnidad({
  valor,
  grupoId,
  competenciasAnuales,
  unidadOriginal,
  onChange,
  error,
}: {
  valor: UnidadForm
  grupoId: number
  competenciasAnuales: ProgramacionAnualItem[]
  unidadOriginal?: UnidadDidacticaItem
  onChange: (valor: UnidadForm) => void
  error?: string
}) {
  const periodos = useQuery({ queryKey: ['docente', 'periodos'], queryFn: docenteApi.periodos })
  const curriculo = useQuery({
    queryKey: ['docente', 'curriculo', grupoId],
    queryFn: () => docenteApi.curriculo(grupoId),
  })

  const programadas = new Set(competenciasAnuales.map((item) => item.competencia_id))
  const catalogo = competenciasCurriculares(curriculo.data)
  const disponibles = catalogo.filter(
    (competencia) =>
      programadas.has(competencia.competencia_id) ||
      valor.competencias.includes(competencia.competencia_id),
  )
  const disponiblesIds = new Set(disponibles.map((item) => item.competencia_id))
  const competenciasAnteriores = (unidadOriginal?.competencias ?? [])
    .filter((item) => valor.competencias.includes(item.competencia_id))
    .filter((item) => !disponiblesIds.has(item.competencia_id))
    .map((item) => ({
      competencia_id: item.competencia_id,
      nombre: item.competencia,
      es_transversal: item.es_transversal,
      capacidades: [],
    }))
  const opcionesCompetencia = [...disponibles, ...competenciasAnteriores]

  function alternar(id: number) {
    onChange({
      ...valor,
      competencias: valor.competencias.includes(id)
        ? valor.competencias.filter((item) => item !== id)
        : [...valor.competencias, id],
    })
  }

  return (
    <div className="grid gap-3">
      <Input
        label="Título de la unidad"
        value={valor.titulo}
        onChange={(evento) => onChange({ ...valor, titulo: evento.target.value })}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Input
          label="Número"
          type="number"
          value={valor.numero ?? ''}
          onChange={(evento) =>
            onChange({ ...valor, numero: evento.target.value ? Number(evento.target.value) : null })
          }
        />
        <Select
          label="Periodo"
          value={valor.periodo_id ?? ''}
          onChange={(evento) =>
            onChange({
              ...valor,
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
        <Select
          label="Estado"
          value={valor.estado}
          onChange={(evento) => onChange({ ...valor, estado: evento.target.value })}
          options={[
            { value: 'borrador', label: 'Borrador' },
            { value: 'activa', label: 'En curso' },
            { value: 'finalizada', label: 'Finalizada' },
          ]}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Situación significativa</label>
        <textarea
          rows={3}
          className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
          value={valor.situacion_significativa}
          onChange={(evento) => onChange({ ...valor, situacion_significativa: evento.target.value })}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Producto"
          value={valor.producto}
          onChange={(evento) => onChange({ ...valor, producto: evento.target.value })}
        />
        <Input
          label="Materiales"
          value={valor.materiales}
          onChange={(evento) => onChange({ ...valor, materiales: evento.target.value })}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Inicio"
          type="date"
          value={valor.fecha_inicio}
          onChange={(evento) => onChange({ ...valor, fecha_inicio: evento.target.value })}
        />
        <Input
          label="Fin"
          type="date"
          value={valor.fecha_fin}
          onChange={(evento) => onChange({ ...valor, fecha_fin: evento.target.value })}
        />
      </div>

      <fieldset>
        <legend className="mb-1 text-sm font-medium text-gray-700">Competencias de la unidad</legend>
        <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-gray-200 p-2">
          {opcionesCompetencia.map((competencia) => (
            <label
              key={competencia.competencia_id}
              className="flex items-center gap-2 text-sm text-gray-700"
            >
              <input
                type="checkbox"
                checked={valor.competencias.includes(competencia.competencia_id)}
                onChange={() => alternar(competencia.competencia_id)}
              />
              {competencia.nombre}
              {!programadas.has(competencia.competencia_id) && (
                <span className="text-xs text-gray-600">No está en el plan del año</span>
              )}
            </label>
          ))}
          {opcionesCompetencia.length === 0 && (
            <p className="text-sm text-gray-600">
              Agrega primero competencias en Plan del año.
            </p>
          )}
        </div>
      </fieldset>

      {error && <p className="text-sm text-gray-700">{error}</p>}
    </div>
  )
}

/** Clases: propósito, secuencia didáctica y estrategias. */
function Clases({ grupoId }: { grupoId: number }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [editor, setEditor] = useState<SesionForm | null>(null)

  const sesiones = useQuery({
    queryKey: ['docente', 'sesiones', grupoId],
    queryFn: () => docenteApi.sesiones(grupoId),
  })
  const unidades = useQuery({
    queryKey: ['docente', 'unidades', grupoId],
    queryFn: () => docenteApi.unidades(grupoId),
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
    { key: 'unidad', label: 'Unidad', render: (fila) => fila.unidad ?? 'Sin unidad' },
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
              unidad_didactica_id: null,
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

      <QueryState queries={[sesiones, unidades]}>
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
                  unidad_didactica_id: fila.unidad_id,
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
            <div className="grid gap-3 sm:grid-cols-3">
              <Select
                label="Unidad"
                value={editor.unidad_didactica_id ?? ''}
                onChange={(evento) =>
                  setEditor({
                    ...editor,
                    unidad_didactica_id: evento.target.value ? Number(evento.target.value) : null,
                  })
                }
                options={[
                  { value: '', label: 'Sin unidad' },
                  ...(unidades.data ?? []).map((unidad) => ({
                    value: String(unidad.unidad_id),
                    label: unidad.titulo,
                  })),
                ]}
              />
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
  unidad_didactica_id: number | null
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
