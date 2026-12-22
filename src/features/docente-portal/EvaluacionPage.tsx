import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowsLeftRight,
  DownloadSimple,
  Eye,
  EyeSlash,
  PencilSimple,
  Plus,
  Printer,
} from '@phosphor-icons/react'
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
  CompetenciaCriterios,
  CurriculoCompetencia,
  EvidenciaEvaluacion,
  FilaInforme,
  GrupoDocente,
} from '@/features/shared/api'
import { usePestanaDocente } from './pestana'

const PESTANAS = ['registro', 'niveles', 'informe'] as const

/** Escala oficial única: el docente captura el nivel, no lo calcula el sistema. */
const NIVELES = ['AD', 'A', 'B', 'C'] as const

const TIPOS_EVALUACION = [
  { value: 'producto', label: 'Producto' },
  { value: 'examen', label: 'Examen' },
  { value: 'tarea', label: 'Tarea' },
  { value: 'observacion', label: 'Observación' },
  { value: 'participacion', label: 'Participación' },
]

const ESTADOS_EVALUACION = [
  { value: 'borrador', label: 'Borrador' },
  { value: 'activa', label: 'Activa' },
  { value: 'cerrada', label: 'Cerrada' },
]

/** Evaluación: registro de notas, niveles de logro e informe del periodo. */
export function EvaluacionPage({
  embedded = false,
}: { embedded?: boolean } = {}) {
  const [params, setParams] = useSearchParams()
  const [pestana] = usePestanaDocente(
    PESTANAS,
    'registro',
    embedded ? 'evaluacionTab' : undefined,
  )
  const grupoId = Number(params.get('grupo')) || 0
  const periodoId = Number(params.get('periodo')) || 0

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const periodos = useQuery({ queryKey: ['docente', 'periodos'], queryFn: docenteApi.periodos })
  const grupo = (grupos.data ?? []).find((item) => item.grupo_id === grupoId)

  const periodoActivo =
    periodoId > 0 ? periodoId : (periodos.data?.find((item) => !item.vencido)?.periodo_id ?? 0)

  function cambiarPeriodo(valor: string) {
    const siguiente = new URLSearchParams(params)
    if (valor) siguiente.set('periodo', valor)
    else siguiente.delete('periodo')
    setParams(siguiente)
  }

  const selectorGrupo = !embedded ? (
    <Select
      label="Curso y sección"
      labelHidden
      containerClassName="w-full sm:w-64"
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
          label: [item.area_curricular, item.curso, item.aula].filter(Boolean).join(' · '),
        })),
      ]}
    />
  ) : null
  const selectorPeriodo = (
    <Select
      label="Periodo"
      labelHidden
      containerClassName="w-56"
      value={periodoActivo || ''}
      onChange={(evento) => cambiarPeriodo(evento.target.value)}
      options={[
        { value: '', label: 'Seleccione periodo' },
        ...(periodos.data ?? []).map((periodo) => ({
          value: String(periodo.periodo_id),
          label: periodo.vencido ? `${periodo.nombre} · cerrado` : periodo.nombre,
        })),
      ]}
    />
  )

  return (
    <div>
      {embedded ? (
        <div className="mb-4 flex flex-wrap items-end gap-2">{selectorPeriodo}</div>
      ) : (
        <PageHeader
          title="Evaluación"
          description={
            grupo
              ? [grupo.area_curricular, grupo.curso, grupo.aula].filter(Boolean).join(' · ')
              : 'Selecciona el curso y la sección que tienes asignados.'
          }
          action={
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {selectorGrupo}
              {selectorPeriodo}
            </div>
          }
        />
      )}

      <QueryState queries={[grupos, periodos]}>
        {!grupo ? (
          <EmptyState
            title={(grupos.data ?? []).length === 0 ? 'Sin cursos asignados' : 'Elige curso y sección'}
            description={
              (grupos.data ?? []).length === 0
                ? 'No tienes asignaciones docentes disponibles para evaluar.'
                : 'La evaluación se organiza por curso, sección y periodo.'
            }
          />
        ) : periodoActivo === 0 ? (
          <EmptyState
            title="Sin periodo activo"
            description="No hay un periodo abierto para registrar evaluación en esta sección."
          />
        ) : pestana === 'registro' ? (
          <RegistroNotas
            key={`${grupo.grupo_id}-${periodoActivo}`}
            grupo={grupo}
            periodoId={periodoActivo}
          />
        ) : pestana === 'niveles' ? (
          <NivelesLogro
            key={`${grupoId}-${periodoActivo}`}
            grupoId={grupoId}
            periodoId={periodoActivo}
          />
        ) : (
          <InformePeriodo
            key={`${grupoId}-${periodoActivo}`}
            grupoId={grupoId}
            periodoId={periodoActivo}
          />
        )}
      </QueryState>
    </div>
  )
}

interface EvaluacionForm {
  id?: number
  competencia_id: number
  capacidad_id: string
  criterio_evaluacion_id: string
  nuevoCriterio: string
  nombre: string
  evidencia: string
  tipo_evaluacion: string
  fecha: string
  estado: string
}

/**
 * Registro de notas (diagrama «Notas» adaptado a la base existente):
 * configura evaluaciones (instrumentos con descripción y abreviatura derivada),
 * muestra capacidades y desempeños, ingresa notas, calcula promedios al instante
 * y marca los cambios sin guardar.
 */
function RegistroNotas({ grupo, periodoId }: { grupo: GrupoDocente; periodoId: number }) {
  const queryClient = useQueryClient()
  const [competenciaId, setCompetenciaId] = useState(0)
  const [orientacion, setOrientacion] = useState<'vertical' | 'horizontal'>('vertical')
  const [verDetalle, setVerDetalle] = useState(true)
  const [borrador, setBorrador] = useState<Record<string, string>>({})
  const [mensaje, setMensaje] = useState('')
  const [editor, setEditor] = useState<EvaluacionForm | null>(null)

  const registro = useQuery({
    queryKey: ['docente', 'evaluacion-registro', grupo.grupo_id, periodoId],
    queryFn: () => docenteApi.evaluacionRegistro(grupo.grupo_id, periodoId),
  })
  const curriculo = useQuery({
    queryKey: ['docente', 'curriculo', grupo.grupo_id],
    queryFn: () => docenteApi.curriculo(grupo.grupo_id),
  })

  const competencias = registro.data?.competencias ?? []
  const activa = competenciaId || competencias[0]?.competencia_id || 0
  const competencia = competencias.find((item) => item.competencia_id === activa)
  const evaluaciones = (registro.data?.evidencias ?? []).filter(
    (item) => item.competencia_id === activa,
  )
  const estudiantes = registro.data?.estudiantes ?? []

  const curriculoCompetencias: CurriculoCompetencia[] = [
    ...(curriculo.data?.niveles ?? []).flatMap((nivel) =>
      nivel.ciclos.flatMap((ciclo) =>
        ciclo.grados.flatMap((grado) => grado.areas.flatMap((area) => area.competencias)),
      ),
    ),
    ...(curriculo.data?.competencias_transversales ?? []),
  ]
  const capacidades =
    curriculoCompetencias.find((item) => item.competencia_id === activa)?.capacidades ?? []

  const guardadas = new Map<string, number | null>()
  for (const evaluacion of registro.data?.evidencias ?? []) {
    for (const valoracion of evaluacion.valoraciones) {
      guardadas.set(
        claveCelda(evaluacion.elemento_evaluacion_id, valoracion.estudiante_id),
        valoracion.nota,
      )
    }
  }

  function textoGuardado(elementoId: number, estudianteId: number): string {
    const nota = guardadas.get(claveCelda(elementoId, estudianteId))
    return nota !== null && nota !== undefined ? String(nota) : ''
  }

  function textoCelda(elementoId: number, estudianteId: number): string {
    const clave = claveCelda(elementoId, estudianteId)
    return borrador[clave] ?? textoGuardado(elementoId, estudianteId)
  }

  function notaCelda(elementoId: number, estudianteId: number): number | null {
    const texto = textoCelda(elementoId, estudianteId).trim()
    if (texto === '') return null
    const valor = Number(texto)
    return Number.isFinite(valor) ? valor : null
  }

  function esSucia(elementoId: number, estudianteId: number): boolean {
    const clave = claveCelda(elementoId, estudianteId)
    return borrador[clave] !== undefined && borrador[clave] !== textoGuardado(elementoId, estudianteId)
  }

  function cambiarCelda(elementoId: number, estudianteId: number, valor: string) {
    setBorrador((previo) => ({ ...previo, [claveCelda(elementoId, estudianteId)]: valor }))
  }

  const clavesSucias = Object.keys(borrador).filter((clave) => {
    const [elementoId, estudianteId] = clave.split('-').map(Number)
    return borrador[clave] !== textoGuardado(elementoId, estudianteId)
  })

  function promedioDe(elementoIds: number[], estudianteId: number): number | null {
    const notas = elementoIds
      .map((elementoId) => notaCelda(elementoId, estudianteId))
      .filter((nota): nota is number => nota !== null)
    if (notas.length === 0) return null
    return notas.reduce((suma, nota) => suma + nota, 0) / notas.length
  }

  function promedioEstudiante(estudianteId: number): number | null {
    return promedioDe(
      evaluaciones.map((item) => item.elemento_evaluacion_id),
      estudianteId,
    )
  }

  const capacidadesEvaluadas = agruparPorCapacidad(evaluaciones)

  const guardar = useMutation({
    mutationFn: async () => {
      const elementoIds = [
        ...new Set(clavesSucias.map((clave) => Number(clave.split('-')[0]))),
      ]
      for (const elementoId of elementoIds) {
        const evaluacion = evaluaciones.find(
          (item) => item.elemento_evaluacion_id === elementoId,
        )
        const items = estudiantes.map((estudiante) => ({
          estudiante_id: estudiante.estudiante_id,
          nota: notaCelda(elementoId, estudiante.estudiante_id),
          valoracion:
            evaluacion?.valoraciones.find(
              (valoracion) => valoracion.estudiante_id === estudiante.estudiante_id,
            )?.valoracion ?? null,
        }))
        await docenteApi.evaluacionValoracionGuardar(elementoId, items)
      }
      return elementoIds.length
    },
    onSuccess: (cantidad) => {
      setBorrador({})
      setMensaje(
        cantidad === 0
          ? 'No hay cambios por guardar.'
          : `Cambios guardados en ${cantidad} ${cantidad === 1 ? 'evaluación' : 'evaluaciones'}.`,
      )
      void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
      void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-notas'] })
      void queryClient.invalidateQueries({ queryKey: ['docente', 'informe-periodo'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudieron guardar las notas.')),
  })

  const guardarEvaluacion = useMutation({
    mutationFn: async () => {
      if (!editor) return
      let criterioId =
        editor.criterio_evaluacion_id && editor.criterio_evaluacion_id !== 'nuevo'
          ? Number(editor.criterio_evaluacion_id)
          : null

      if (editor.criterio_evaluacion_id === 'nuevo' && editor.nuevoCriterio.trim()) {
        const creado = await docenteApi.criterioGuardar({
          competencia_id: editor.competencia_id,
          capacidad_id: editor.capacidad_id ? Number(editor.capacidad_id) : null,
          nombre: editor.nuevoCriterio.trim(),
          descripcion: editor.evidencia.trim() || null,
        })
        criterioId = creado.criterio_evaluacion_id
      }

      await docenteApi.evaluacionEvidenciaGuardar({
        id: editor.id,
        grupo_id: grupo.grupo_id,
        periodo_id: periodoId,
        competencia_id: editor.competencia_id,
        criterio_evaluacion_id: criterioId,
        capacidad_id: editor.capacidad_id ? Number(editor.capacidad_id) : null,
        nombre: editor.nombre.trim(),
        evidencia: editor.evidencia.trim() || null,
        tipo_evaluacion: editor.tipo_evaluacion || null,
        fecha: editor.fecha || null,
        estado: editor.estado || null,
      })
    },
    onSuccess: () => {
      setEditor(null)
      setMensaje('Evaluación configurada correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
      void queryClient.invalidateQueries({ queryKey: ['docente', 'criterios'] })
    },
    onError: (error) =>
      setMensaje(apiErrorMessage(error, 'No se pudo guardar la configuración de la evaluación.')),
  })

  function abrirNueva() {
    setEditor({
      competencia_id: activa,
      capacidad_id: '',
      criterio_evaluacion_id: '',
      nuevoCriterio: '',
      nombre: '',
      evidencia: '',
      tipo_evaluacion: 'producto',
      fecha: new Date().toISOString().slice(0, 10),
      estado: 'borrador',
    })
  }

  function abrirEdicion(evaluacion: EvidenciaEvaluacion) {
    setEditor({
      id: evaluacion.elemento_evaluacion_id,
      competencia_id: evaluacion.competencia_id ?? activa,
      capacidad_id: evaluacion.capacidad_id ? String(evaluacion.capacidad_id) : '',
      criterio_evaluacion_id: evaluacion.criterio_evaluacion_id
        ? String(evaluacion.criterio_evaluacion_id)
        : '',
      nuevoCriterio: '',
      nombre: evaluacion.nombre,
      evidencia: evaluacion.evidencia ?? '',
      tipo_evaluacion: evaluacion.tipo_evaluacion ?? 'producto',
      fecha: evaluacion.fecha ?? '',
      estado: evaluacion.estado ?? 'borrador',
    })
  }

  function guardarCambios() {
    for (const clave of clavesSucias) {
      const texto = borrador[clave].trim()
      if (texto === '') continue
      const valor = Number(texto)
      if (!Number.isFinite(valor) || valor < 0 || valor > 20) {
        setMensaje('Las notas deben estar entre 0 y 20.')
        return
      }
    }
    guardar.mutate()
  }

  function exportarExcel() {
    if (!registro.data) return
    const filas: string[][] = [
      [
        'Estudiante',
        ...evaluaciones.map((item) => `${item.nombre} (${abreviatura(item.nombre)})`),
        'Promedio',
      ],
      ...estudiantes.map((estudiante) => [
        estudiante.nombre_completo,
        ...evaluaciones.map(
          (item) => textoCelda(item.elemento_evaluacion_id, estudiante.estudiante_id) || '',
        ),
        promedioEstudiante(estudiante.estudiante_id)?.toFixed(1) ?? '',
      ]),
    ]
    descargarCsv(
      `notas-${archivoSeguro(grupo.curso)}-${archivoSeguro(grupo.aula)}-${archivoSeguro(registro.data.periodo)}.csv`,
      filas,
    )
  }

  const columnasEvaluaciones: DataTableColumn<EvidenciaEvaluacion>[] = [
    {
      key: 'nombre',
      label: 'Instrumento',
      render: (fila) => (
        <span>
          <span className="font-medium text-gray-900">{fila.nombre}</span>{' '}
          <span className="text-gray-600">{abreviatura(fila.nombre)}</span>
        </span>
      ),
    },
    { key: 'capacidad', label: 'Capacidad', render: (fila) => fila.capacidad ?? '—' },
    { key: 'criterio', label: 'Criterio', render: (fila) => fila.criterio ?? '—' },
    { key: 'tipo', label: 'Tipo', render: (fila) => fila.tipo_evaluacion ?? '—' },
    { key: 'fecha', label: 'Fecha', render: (fila) => fila.fecha ?? '—' },
    {
      key: 'estado',
      label: 'Estado',
      render: (fila) => <Badge>{fila.estado ?? 'borrador'}</Badge>,
    },
  ]

  return (
    <div>
      {mensaje && (
        <div className="mb-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
          {mensaje}
        </div>
      )}

      <QueryState queries={[registro]}>
        <section className="mb-4 rounded-lg border border-gray-100 bg-white">
          <div className="flex items-center justify-between gap-2 px-4 py-2">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Capacidades y desempeños</h2>
              <p className="text-xs text-gray-600">
                {competencia?.nombre ?? 'Selecciona una competencia'}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setVerDetalle((previo) => !previo)}>
              {verDetalle ? <EyeSlash size={16} /> : <Eye size={16} />}
              {verDetalle ? 'Ocultar' : 'Mostrar'}
            </Button>
          </div>
          {verDetalle && (
            <div className="border-t border-gray-100 px-4 py-3">
              {capacidades.length === 0 ? (
                <p className="text-xs text-gray-600">
                  El catálogo curricular no tiene capacidades para esta competencia.
                </p>
              ) : (
                <ul className="space-y-2">
                  {capacidades.map((capacidad) => (
                    <li key={capacidad.capacidad_id}>
                      <p className="text-sm text-gray-800">{capacidad.nombre}</p>
                      {capacidad.desempenos.length > 0 && (
                        <p className="mt-0.5 text-xs text-gray-600">
                          <span className="font-medium">Desempeños:</span>{' '}
                          {capacidad.desempenos.map((desempeno) => desempeno.nombre).join(' · ')}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-2">
            <Select
              label="Competencia"
              containerClassName="w-72"
              value={activa ? String(activa) : ''}
              onChange={(evento) => {
                setCompetenciaId(Number(evento.target.value) || 0)
                setBorrador({})
              }}
              options={
                competencias.length === 0
                  ? [{ value: '', label: 'Sin competencias programadas' }]
                  : competencias.map((item) => ({
                      value: String(item.competencia_id),
                      label: item.es_transversal ? `${item.nombre} (transversal)` : item.nombre,
                    }))
              }
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setOrientacion((previo) => (previo === 'vertical' ? 'horizontal' : 'vertical'))
              }
            >
              <ArrowsLeftRight size={16} />
              {orientacion === 'vertical' ? 'Orientación horizontal' : 'Orientación vertical'}
            </Button>
            <Button size="sm" onClick={abrirNueva} disabled={competencias.length === 0}>
              <Plus size={16} />
              Configurar evaluación
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {clavesSucias.length > 0 && (
              <Badge tone="solid">{clavesSucias.length} sin guardar</Badge>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={exportarExcel}
              disabled={evaluaciones.length === 0}
            >
              <DownloadSimple size={16} />
              Excel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => window.print()}
              disabled={evaluaciones.length === 0}
            >
              <Printer size={16} />
              PDF
            </Button>
            <Button
              size="sm"
              loading={guardar.isPending}
              disabled={clavesSucias.length === 0}
              onClick={guardarCambios}
            >
              Guardar cambios
            </Button>
          </div>
        </div>

        {competencias.length === 0 ? (
          <EmptyState
            title="Sin competencias para evaluar"
            description="Programa primero las competencias de la sección en «Plan del año»."
          />
        ) : (
          <>
            {evaluaciones.length > 0 && (
              <section className="mb-4">
                <h2 className="mb-2 text-sm font-semibold text-gray-900">
                  Evaluaciones configuradas
                </h2>
                <DataTable
                  columns={columnasEvaluaciones}
                  rows={evaluaciones}
                  rowKey={(fila) => String(fila.elemento_evaluacion_id)}
                  minWidthClassName="min-w-[720px]"
                  rowActions={(fila) => (
                    <ActionButton label="Editar evaluación" onClick={() => abrirEdicion(fila)}>
                      <PencilSimple size={16} />
                    </ActionButton>
                  )}
                />
              </section>
            )}

            {evaluaciones.length === 0 ? (
              <EmptyState
                title="Sin evaluaciones configuradas"
                description="Agrega un instrumento de evaluación para empezar a registrar notas."
                action={
                  <Button size="sm" onClick={abrirNueva}>
                    <Plus size={16} />
                    Configurar evaluación
                  </Button>
                }
              />
            ) : orientacion === 'vertical' ? (
              <MatrizVertical
                estudiantes={estudiantes}
                evaluaciones={evaluaciones}
                textoCelda={textoCelda}
                esSucia={esSucia}
                cambiarCelda={cambiarCelda}
                promedioEstudiante={promedioEstudiante}
              />
            ) : (
              <MatrizHorizontal
                estudiantes={estudiantes}
                evaluaciones={evaluaciones}
                textoCelda={textoCelda}
                esSucia={esSucia}
                cambiarCelda={cambiarCelda}
                promedioEstudiante={promedioEstudiante}
              />
            )}

            {evaluaciones.length > 0 && capacidadesEvaluadas.length > 0 && (
              <section className="mt-6">
                <h2 className="mb-1 text-sm font-semibold text-gray-900">
                  Resultados por capacidad
                </h2>
                <p className="mb-2 max-w-prose text-xs text-gray-600">
                  Promedio vigesimal de las evaluaciones de cada capacidad y de la competencia. Es
                  un cálculo auxiliar: el nivel oficial se registra en «Niveles de logro».
                </p>
                <div className="overflow-x-auto rounded-lg border border-gray-100 bg-white">
                  <table className="w-full min-w-[640px] text-left text-[12px] leading-4">
                    <thead>
                      <tr className="bg-gray-50">
                        <th scope="col" className="px-4 py-2 font-semibold text-gray-600">
                          Estudiante
                        </th>
                        {capacidadesEvaluadas.map((capacidad) => (
                          <th
                            key={capacidad.capacidad_id}
                            scope="col"
                            className="px-4 py-2 text-right font-semibold text-gray-600"
                          >
                            {capacidad.nombre}
                          </th>
                        ))}
                        <th
                          scope="col"
                          className="px-4 py-2 text-right font-semibold text-gray-600"
                        >
                          Competencia
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {estudiantes.map((estudiante) => (
                        <tr key={estudiante.estudiante_id}>
                          <td className="px-4 py-2 font-medium text-gray-900">
                            {estudiante.nombre_completo}
                          </td>
                          {capacidadesEvaluadas.map((capacidad) => (
                            <td
                              key={capacidad.capacidad_id}
                              className="px-4 py-2 text-right tabular-nums text-gray-700"
                            >
                              {formatoNota(
                                promedioDe(
                                  capacidad.evaluaciones.map(
                                    (item) => item.elemento_evaluacion_id,
                                  ),
                                  estudiante.estudiante_id,
                                ),
                              )}
                            </td>
                          ))}
                          <td className="px-4 py-2 text-right font-medium tabular-nums text-gray-900">
                            {formatoNota(promedioEstudiante(estudiante.estudiante_id))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </QueryState>

      <Modal
        open={editor !== null}
        title={editor?.id ? 'Editar evaluación' : 'Configurar evaluación'}
        onClose={() => setEditor(null)}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditor(null)}>
              Cancelar
            </Button>
            <Button
              size="sm"
              loading={guardarEvaluacion.isPending}
              disabled={
                !editor?.nombre.trim() ||
                (editor?.criterio_evaluacion_id === 'nuevo' && !editor.nuevoCriterio.trim())
              }
              onClick={() => guardarEvaluacion.mutate()}
            >
              Guardar configuración
            </Button>
          </>
        }
      >
        {editor && (
          <FormularioEvaluacion
            valor={editor}
            competencias={competencias}
            curriculoCompetencias={curriculoCompetencias}
            onChange={setEditor}
          />
        )}
      </Modal>
    </div>
  )
}

function FormularioEvaluacion({
  valor,
  competencias,
  curriculoCompetencias,
  onChange,
}: {
  valor: EvaluacionForm
  competencias: CompetenciaCriterios[]
  curriculoCompetencias: CurriculoCompetencia[]
  onChange: (valor: EvaluacionForm) => void
}) {
  const criterios =
    competencias.find((item) => item.competencia_id === valor.competencia_id)?.criterios ?? []
  const capacidades =
    curriculoCompetencias.find((item) => item.competencia_id === valor.competencia_id)
      ?.capacidades ?? []

  const opcionesTipo = TIPOS_EVALUACION.some((tipo) => tipo.value === valor.tipo_evaluacion)
    ? TIPOS_EVALUACION
    : [
        { value: valor.tipo_evaluacion, label: valor.tipo_evaluacion || 'Sin tipo' },
        ...TIPOS_EVALUACION,
      ]

  return (
    <div className="grid gap-3">
      <Select
        label="Competencia"
        value={String(valor.competencia_id)}
        onChange={(evento) =>
          onChange({
            ...valor,
            competencia_id: Number(evento.target.value),
            capacidad_id: '',
            criterio_evaluacion_id: '',
            nuevoCriterio: '',
          })
        }
        options={competencias.map((item) => ({
          value: String(item.competencia_id),
          label: item.nombre,
        }))}
      />

      <Select
        label="Capacidad"
        value={valor.capacidad_id}
        onChange={(evento) => onChange({ ...valor, capacidad_id: evento.target.value })}
        options={[
          { value: '', label: 'Sin capacidad' },
          ...capacidades.map((capacidad) => ({
            value: String(capacidad.capacidad_id),
            label: capacidad.nombre,
          })),
        ]}
      />

      <Select
        label="Criterio"
        value={valor.criterio_evaluacion_id}
        onChange={(evento) =>
          onChange({ ...valor, criterio_evaluacion_id: evento.target.value })
        }
        options={[
          { value: '', label: 'Sin criterio' },
          ...criterios.map((criterio) => ({
            value: String(criterio.criterio_evaluacion_id),
            label: criterio.nombre,
          })),
          { value: 'nuevo', label: 'Nuevo criterio…' },
        ]}
      />

      {valor.criterio_evaluacion_id === 'nuevo' && (
        <Input
          label="Nombre del nuevo criterio"
          maxLength={200}
          value={valor.nuevoCriterio}
          onChange={(evento) => onChange({ ...valor, nuevoCriterio: evento.target.value })}
        />
      )}

      <Input
        label="Instrumento de evaluación"
        maxLength={255}
        value={valor.nombre}
        onChange={(evento) => onChange({ ...valor, nombre: evento.target.value })}
      />
      {valor.nombre.trim() && (
        <p className="-mt-1 text-xs text-gray-600">
          En la tabla se mostrará como{' '}
          <strong className="font-semibold text-gray-900">{abreviatura(valor.nombre)}</strong>.
        </p>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Descripción de la evidencia
        </label>
        <textarea
          rows={3}
          maxLength={250}
          className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
          value={valor.evidencia}
          onChange={(evento) => onChange({ ...valor, evidencia: evento.target.value })}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Select
          label="Tipo"
          value={valor.tipo_evaluacion}
          onChange={(evento) => onChange({ ...valor, tipo_evaluacion: evento.target.value })}
          options={opcionesTipo}
        />
        <Input
          label="Fecha"
          type="date"
          value={valor.fecha}
          onChange={(evento) => onChange({ ...valor, fecha: evento.target.value })}
        />
        <Select
          label="Estado"
          value={valor.estado}
          onChange={(evento) => onChange({ ...valor, estado: evento.target.value })}
          options={ESTADOS_EVALUACION}
        />
      </div>
    </div>
  )
}

interface MatrizProps {
  estudiantes: Array<{ estudiante_id: number; nombre_completo: string }>
  evaluaciones: EvidenciaEvaluacion[]
  textoCelda: (elementoId: number, estudianteId: number) => string
  esSucia: (elementoId: number, estudianteId: number) => boolean
  cambiarCelda: (elementoId: number, estudianteId: number, valor: string) => void
  promedioEstudiante: (estudianteId: number) => number | null
}

function CeldaNota({
  elementoId,
  estudianteId,
  estudiante,
  evaluacion,
  textoCelda,
  esSucia,
  cambiarCelda,
}: {
  elementoId: number
  estudianteId: number
  estudiante: string
  evaluacion: EvidenciaEvaluacion
  textoCelda: MatrizProps['textoCelda']
  esSucia: MatrizProps['esSucia']
  cambiarCelda: MatrizProps['cambiarCelda']
}) {
  const sucia = esSucia(elementoId, estudianteId)
  return (
    <span className="inline-flex items-center gap-1">
      <input
        type="number"
        min={0}
        max={20}
        step={0.1}
        inputMode="decimal"
        aria-label={`Nota de ${estudiante} en ${evaluacion.nombre}`}
        value={textoCelda(elementoId, estudianteId)}
        onChange={(evento) => cambiarCelda(elementoId, estudianteId, evento.target.value)}
        className={`h-8 w-16 rounded-lg border bg-white px-2 text-right text-sm tabular-nums text-gray-900 focus:outline-2 focus:outline-offset-1 focus:outline-gray-500 ${
          sucia ? 'border-gray-900 bg-gray-50' : 'border-gray-500'
        }`}
      />
      {sucia && (
        <span
          className="size-1.5 rounded-full bg-gray-900"
          title="Cambio sin guardar"
          aria-label="Cambio sin guardar"
        />
      )}
    </span>
  )
}

function MatrizVertical({
  estudiantes,
  evaluaciones,
  textoCelda,
  esSucia,
  cambiarCelda,
  promedioEstudiante,
}: MatrizProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-100 bg-white">
      <table className="w-full min-w-[720px] text-left text-[12px] leading-4">
        <thead>
          <tr className="bg-gray-50">
            <th scope="col" className="px-4 py-2 font-semibold text-gray-600">
              Estudiante
            </th>
            {evaluaciones.map((evaluacion) => (
              <th
                key={evaluacion.elemento_evaluacion_id}
                scope="col"
                title={`${evaluacion.nombre}${evaluacion.evidencia ? ` · ${evaluacion.evidencia}` : ''}`}
                className="px-3 py-2 font-semibold text-gray-600"
              >
                <span className="block">{abreviatura(evaluacion.nombre)}</span>
                <span className="block font-normal text-gray-500">
                  {evaluacion.capacidad ?? 'Sin capacidad'}
                </span>
              </th>
            ))}
            <th scope="col" className="px-4 py-2 text-right font-semibold text-gray-600">
              Promedio
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {estudiantes.map((estudiante) => (
            <tr key={estudiante.estudiante_id}>
              <td className="px-4 py-2 font-medium text-gray-900">
                {estudiante.nombre_completo}
              </td>
              {evaluaciones.map((evaluacion) => (
                <td key={evaluacion.elemento_evaluacion_id} className="px-3 py-1">
                  <CeldaNota
                    elementoId={evaluacion.elemento_evaluacion_id}
                    estudianteId={estudiante.estudiante_id}
                    estudiante={estudiante.nombre_completo}
                    evaluacion={evaluacion}
                    textoCelda={textoCelda}
                    esSucia={esSucia}
                    cambiarCelda={cambiarCelda}
                  />
                </td>
              ))}
              <td className="px-4 py-2 text-right font-medium tabular-nums text-gray-900">
                {formatoNota(promedioEstudiante(estudiante.estudiante_id))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function MatrizHorizontal({
  estudiantes,
  evaluaciones,
  textoCelda,
  esSucia,
  cambiarCelda,
  promedioEstudiante,
}: MatrizProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-100 bg-white">
      <table className="w-full min-w-[720px] text-left text-[12px] leading-4">
        <thead>
          <tr className="bg-gray-50">
            <th scope="col" className="px-4 py-2 font-semibold text-gray-600">
              Evaluación
            </th>
            {estudiantes.map((estudiante) => (
              <th
                key={estudiante.estudiante_id}
                scope="col"
                className="px-3 py-2 font-semibold text-gray-600"
              >
                {estudiante.nombre_completo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {evaluaciones.map((evaluacion) => (
            <tr key={evaluacion.elemento_evaluacion_id}>
              <td className="px-4 py-2">
                <span className="block font-medium text-gray-900">{evaluacion.nombre}</span>
                <span className="block text-xs text-gray-600">
                  {abreviatura(evaluacion.nombre)} · {evaluacion.capacidad ?? 'Sin capacidad'}
                </span>
              </td>
              {estudiantes.map((estudiante) => (
                <td key={estudiante.estudiante_id} className="px-3 py-1">
                  <CeldaNota
                    elementoId={evaluacion.elemento_evaluacion_id}
                    estudianteId={estudiante.estudiante_id}
                    estudiante={estudiante.nombre_completo}
                    evaluacion={evaluacion}
                    textoCelda={textoCelda}
                    esSucia={esSucia}
                    cambiarCelda={cambiarCelda}
                  />
                </td>
              ))}
            </tr>
          ))}
          <tr className="bg-gray-50">
            <td className="px-4 py-2 font-semibold text-gray-600">Promedio</td>
            {estudiantes.map((estudiante) => (
              <td
                key={estudiante.estudiante_id}
                className="px-3 py-2 text-right font-medium tabular-nums text-gray-900"
              >
                {formatoNota(promedioEstudiante(estudiante.estudiante_id))}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}

/** Niveles de logro oficiales: escala AD/A/B/C, captura manual. */
function NivelesLogro({ grupoId, periodoId }: { grupoId: number; periodoId: number }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [verTransversales, setVerTransversales] = useState(false)
  const [celda, setCelda] = useState<{
    estudiante_id: number
    nombre: string
    competencia_id: number
    competencia: string
    nivel_logro: string
    conclusion: string
    observaciones: string
  } | null>(null)

  const notas = useQuery({
    queryKey: ['docente', 'evaluacion-notas', grupoId, periodoId],
    queryFn: () => docenteApi.evaluacionNotas(grupoId, periodoId),
  })

  const guardar = useMutation({
    mutationFn: () =>
      docenteApi.evaluacionNivelGuardar(grupoId, periodoId, [
        {
          estudiante_id: celda?.estudiante_id ?? 0,
          competencia_id: celda?.competencia_id ?? 0,
          nivel_logro: celda?.nivel_logro ?? '',
          conclusion_descriptiva: celda?.conclusion || null,
          observaciones_generales: celda?.observaciones || null,
        },
      ]),
    onSuccess: (resultado) => {
      setCelda(null)
      setMensaje(
        resultado.pendientes > 0
          ? `Guardado. Quedan ${resultado.pendientes} competencias sin nivel en la sección.`
          : 'Nivel de logro guardado. La sección está completa para este periodo.',
      )
      void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-notas'] })
      void queryClient.invalidateQueries({ queryKey: ['docente', 'informe-periodo'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar el nivel de logro.')),
  })

  const competencias = notas.data?.competencias ?? []
  const visibles = competencias.filter((item) => verTransversales || !item.es_transversal)
  const idsVisibles = new Set(visibles.map((item) => item.competencia_id))

  if (competencias.length === 0) {
    return (
      <EmptyState
        title="Sin competencias para evaluar"
        description="Programa primero las competencias de la sección en «Plan del año»."
      />
    )
  }

  return (
    <div>
      {mensaje && (
        <div className="mb-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
          {mensaje}
        </div>
      )}

      <QueryState queries={[notas]}>
        {competencias.some((item) => item.es_transversal) && (
          <div className="mb-3 flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setVerTransversales((previo) => !previo)}
            >
              {verTransversales ? <EyeSlash size={16} /> : <Eye size={16} />}
              {verTransversales ? 'Ocultar transversales' : 'Mostrar transversales'}
            </Button>
          </div>
        )}

        {visibles.length === 0 ? (
          <EmptyState
            title="Sin competencias visibles"
            description="Todas las competencias de esta sección son transversales. Muéstralas para registrar sus niveles."
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-100 bg-white">
            <table className="w-full min-w-[720px] text-left text-[12px] leading-4">
              <thead>
                <tr className="bg-gray-50">
                  <th scope="col" className="px-4 py-2 font-semibold text-gray-600">
                    Estudiante
                  </th>
                  {visibles.map((competencia) => (
                    <th
                      key={competencia.competencia_id}
                      scope="col"
                      className="px-4 py-2 font-semibold text-gray-600"
                    >
                      {competencia.nombre}
                      {competencia.es_transversal && (
                        <span className="ml-1 font-normal text-gray-500">(transversal)</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(notas.data?.estudiantes ?? []).map((fila) => (
                  <tr key={fila.estudiante_id}>
                    <td className="px-4 py-2 font-medium text-gray-900">{fila.nombre_completo}</td>
                    {fila.competencias
                      .filter((celdaFila) => idsVisibles.has(celdaFila.competencia_id))
                      .map((celdaFila) => (
                        <td key={celdaFila.competencia_id} className="px-4 py-2">
                          <button
                            type="button"
                            className="rounded-md px-2 py-1 text-left hover:bg-gray-100"
                            onClick={() =>
                              setCelda({
                                estudiante_id: fila.estudiante_id,
                                nombre: fila.nombre_completo,
                                competencia_id: celdaFila.competencia_id,
                                competencia: celdaFila.nombre,
                                nivel_logro: celdaFila.nivel_logro ?? '',
                                conclusion: celdaFila.conclusion_descriptiva ?? '',
                                observaciones: celdaFila.observaciones_generales ?? '',
                              })
                            }
                          >
                            {celdaFila.registrado ? (
                              <Badge tone="solid">{celdaFila.nivel_logro}</Badge>
                            ) : (
                              <span className="text-gray-500">Sin registrar</span>
                            )}
                          </button>
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-3 text-xs text-gray-600">
          {notas.data?.pendientes ?? 0} competencias pendientes de nivel en esta sección. Haz clic en
          una celda para capturar el nivel y la conclusión descriptiva.
        </p>
      </QueryState>

      <Modal
        open={celda !== null}
        title={`${celda?.nombre ?? ''} · ${celda?.competencia ?? ''}`}
        onClose={() => setCelda(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCelda(null)}>
              Cancelar
            </Button>
            <Button
              size="sm"
              loading={guardar.isPending}
              disabled={!celda?.nivel_logro}
              onClick={() => guardar.mutate()}
            >
              Guardar nivel
            </Button>
          </>
        }
      >
        {celda && (
          <div className="grid gap-3">
            <fieldset>
              <legend className="mb-1 text-sm font-medium text-gray-700">Nivel de logro</legend>
              <div className="flex gap-2">
                {NIVELES.map((nivel) => (
                  <button
                    key={nivel}
                    type="button"
                    aria-pressed={celda.nivel_logro === nivel}
                    onClick={() => setCelda({ ...celda, nivel_logro: nivel })}
                    className={`h-9 flex-1 rounded-lg border text-sm font-semibold transition-colors ${
                      celda.nivel_logro === nivel
                        ? 'border-gray-900 bg-gray-900 text-white'
                        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {nivel}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-gray-600">
                Captura manual: el vigesimal no se convierte a nivel automáticamente.
              </p>
            </fieldset>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Conclusión descriptiva (máx. 350)
              </label>
              <textarea
                rows={4}
                maxLength={350}
                className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
                value={celda.conclusion}
                onChange={(evento) => setCelda({ ...celda, conclusion: evento.target.value })}
              />
              <p className="mt-1 text-right text-xs tabular-nums text-gray-600">
                {celda.conclusion.length}/350
              </p>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Observaciones (campo aparte)
              </label>
              <textarea
                rows={2}
                className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
                value={celda.observaciones}
                onChange={(evento) => setCelda({ ...celda, observaciones: evento.target.value })}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

/** Informe del periodo: solo lectura para el cierre del periodo. */
function InformePeriodo({ grupoId, periodoId }: { grupoId: number; periodoId: number }) {
  const informe = useQuery({
    queryKey: ['docente', 'informe-periodo', grupoId, periodoId],
    queryFn: () => docenteApi.informePeriodo(grupoId, periodoId),
  })

  const competencias = informe.data?.competencias ?? []
  const situaciones = new Map(
    (informe.data?.situaciones ?? []).map((item) => [item.estudiante_id, item]),
  )

  if (competencias.length === 0) {
    return (
      <EmptyState
        title="Sin informe para este periodo"
        description="Programa las competencias y registra los niveles de logro para ver el informe."
      />
    )
  }

  function exportarInforme() {
    if (!informe.data) return
    const filas: string[][] = [
      ['Estudiante', ...competencias.map((item) => item.nombre), 'Situación'],
      ...(informe.data.estudiantes ?? []).map((fila) => [
        fila.nombre_completo,
        ...fila.competencias.map((celda) => celda.nivel_logro ?? ''),
        situaciones.get(fila.estudiante_id)?.situacion ?? '',
      ]),
    ]
    descargarCsv(`informe-${archivoSeguro(informe.data.periodo)}.csv`, filas)
  }

  return (
    <QueryState queries={[informe]}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={informe.data?.listo_para_cerrar ? 'solid' : 'neutral'}>
            {informe.data?.listo_para_cerrar ? 'Listo para cerrar' : 'Incompleto'}
          </Badge>
          <span className="text-xs text-gray-600">
            {informe.data?.pendientes ?? 0} estudiantes con competencias pendientes de nivel.
          </span>
        </div>
        <Button variant="secondary" size="sm" onClick={exportarInforme}>
          <DownloadSimple size={16} />
          Exportar Excel
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-100 bg-white">
        <table className="w-full min-w-[720px] text-left text-[12px] leading-4">
          <thead>
            <tr className="bg-gray-50">
              <th scope="col" className="px-4 py-2 font-semibold text-gray-600">
                Estudiante
              </th>
              {competencias.map((competencia) => (
                <th
                  key={competencia.competencia_id}
                  scope="col"
                  className="px-4 py-2 font-semibold text-gray-600"
                >
                  {competencia.nombre}
                </th>
              ))}
              <th scope="col" className="px-4 py-2 font-semibold text-gray-600">
                Situación
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(informe.data?.estudiantes ?? []).map((fila: FilaInforme) => (
              <tr key={fila.estudiante_id}>
                <td className="px-4 py-2 font-medium text-gray-900">{fila.nombre_completo}</td>
                {fila.competencias.map((celda) => (
                  <td key={celda.competencia_id} className="px-4 py-2 text-gray-700">
                    {celda.nivel_logro ?? '—'}
                  </td>
                ))}
                <td className="px-4 py-2 text-gray-700">
                  {situaciones.get(fila.estudiante_id)?.situacion ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 max-w-prose text-xs text-gray-600">
        El informe no promedia entre periodos ni convierte escalas. Las conclusiones descriptivas y las
        observaciones quedan en el registro de cada estudiante.
      </p>
    </QueryState>
  )
}

function claveCelda(elementoId: number, estudianteId: number): string {
  return `${elementoId}-${estudianteId}`
}

function agruparPorCapacidad(evaluaciones: EvidenciaEvaluacion[]): Array<{
  capacidad_id: number
  nombre: string
  evaluaciones: EvidenciaEvaluacion[]
}> {
  const grupos = new Map<
    number,
    { capacidad_id: number; nombre: string; evaluaciones: EvidenciaEvaluacion[] }
  >()
  for (const evaluacion of evaluaciones) {
    const id = evaluacion.capacidad_id ?? 0
    const grupo = grupos.get(id) ?? {
      capacidad_id: id,
      nombre: evaluacion.capacidad ?? 'Sin capacidad',
      evaluaciones: [],
    }
    grupo.evaluaciones.push(evaluacion)
    grupos.set(id, grupo)
  }
  return [...grupos.values()]
}

/** Abreviatura estable del instrumento para los encabezados de la matriz. */
function abreviatura(texto: string): string {
  const palabras = texto
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (palabras.length === 0) return '—'
  if (palabras.length === 1) return palabras[0].slice(0, 4).toUpperCase()
  return palabras
    .slice(0, 4)
    .map((palabra) => palabra[0])
    .join('')
    .toUpperCase()
}

function formatoNota(valor: number | null): string {
  return valor === null ? '—' : valor.toFixed(1)
}

function archivoSeguro(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
}

function descargarCsv(nombre: string, filas: string[][]) {
  const csv =
    '\uFEFF' +
    filas
      .map((fila) => fila.map((celda) => `"${celda.replace(/"/g, '""')}"`).join(';'))
      .join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  enlace.click()
  URL.revokeObjectURL(url)
}
