import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PencilSimple, Plus } from '@phosphor-icons/react'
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
import type { CriterioEvaluacion, EvidenciaEvaluacion, FilaInforme } from '@/features/shared/api'
import { usePestanaDocente } from './pestana'

const PESTANAS = ['internas', 'competencias', 'informe'] as const

/** Escala oficial única: el docente captura el nivel, no lo calcula el sistema. */
const NIVELES = ['AD', 'A', 'B', 'C'] as const

/** Evaluación: notas internas, notas por competencia e informe del periodo. */
export function EvaluacionPage({
  embedded = false,
}: { embedded?: boolean } = {}) {
  const [params, setParams] = useSearchParams()
  const [pestana] = usePestanaDocente(
    PESTANAS,
    'internas',
    embedded ? 'evaluacionTab' : undefined,
  )
  const grupoId = Number(params.get('grupo')) || 0
  const periodoId = Number(params.get('periodo')) || 0

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const periodos = useQuery({ queryKey: ['docente', 'periodos'], queryFn: docenteApi.periodos })

  const periodoActivo =
    periodoId > 0 ? periodoId : (periodos.data?.find((item) => !item.vencido)?.periodo_id ?? 0)

  function actualizar(clave: string, valor: string) {
    const siguiente = new URLSearchParams(params)
    if (valor) siguiente.set(clave, valor)
    else siguiente.delete(clave)
    setParams(siguiente)
  }

  const selectores = (
    <>
      {!embedded && (
        <Select
          label="Sección"
          labelHidden
          containerClassName="w-64"
          value={grupoId || ''}
          onChange={(evento) => actualizar('grupo', evento.target.value)}
          options={[
            { value: '', label: 'Seleccione sección' },
            ...(grupos.data ?? []).map((grupo) => ({
              value: String(grupo.grupo_id),
              label: `${grupo.curso} · ${grupo.aula}`,
            })),
          ]}
        />
      )}
      <Select
        label="Periodo"
        labelHidden
        containerClassName="w-48"
        value={periodoActivo || ''}
        onChange={(evento) => actualizar('periodo', evento.target.value)}
        options={[
          { value: '', label: 'Seleccione periodo' },
          ...(periodos.data ?? []).map((periodo) => ({
            value: String(periodo.periodo_id),
            label: periodo.vencido ? `${periodo.nombre} · cerrado` : periodo.nombre,
          })),
        ]}
      />
    </>
  )

  return (
    <div>
      {embedded ? (
        <div className="mb-4 flex flex-wrap items-end gap-2">{selectores}</div>
      ) : (
        <PageHeader
          title="Evaluación"
          description="Del criterio al nivel de logro, sin atajos"
          action={selectores}
        />
      )}

      <QueryState queries={[grupos, periodos]}>
        {grupoId === 0 || periodoActivo === 0 ? (
          <EmptyState
            title="Elige una sección y un periodo"
            description="La evaluación se registra siempre dentro de un periodo concreto."
          />
        ) : pestana === 'internas' ? (
          <NotasInternas grupoId={grupoId} periodoId={periodoActivo} />
        ) : pestana === 'competencias' ? (
          <NotasCompetencia grupoId={grupoId} periodoId={periodoActivo} />
        ) : (
          <InformePeriodo grupoId={grupoId} periodoId={periodoActivo} />
        )}
      </QueryState>
    </div>
  )
}

/** Notas internas: criterios, evidencias y valoraciones (vigesimal auxiliar). */
function NotasInternas({ grupoId, periodoId }: { grupoId: number; periodoId: number }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [criterio, setCriterio] = useState<{
    id?: number
    competencia_id: string
    nombre: string
    descripcion: string
  } | null>(null)
  const [evidencia, setEvidencia] = useState<{
    id?: number
    nombre: string
    competencia_id: string
    criterio_evaluacion_id: string
    tipo_evaluacion: string
    fecha: string
  } | null>(null)
  const [valorando, setValorando] = useState<EvidenciaEvaluacion | null>(null)

  const registro = useQuery({
    queryKey: ['docente', 'evaluacion-registro', grupoId, periodoId],
    queryFn: () => docenteApi.evaluacionRegistro(grupoId, periodoId),
  })

  const competencias = registro.data?.competencias ?? []
  const criterios = registro.data?.competencias.flatMap((item) => item.criterios) ?? []
  const evidencias = registro.data?.evidencias ?? []
  const estudiantes = registro.data?.estudiantes ?? []

  const guardarCriterio = useMutation({
    mutationFn: () =>
      docenteApi.criterioGuardar({
        id: criterio?.id,
        competencia_id: Number(criterio?.competencia_id ?? 0),
        nombre: criterio?.nombre ?? '',
        descripcion: criterio?.descripcion || null,
      }),
    onSuccess: () => {
      setCriterio(null)
      setMensaje('Criterio guardado correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
      void queryClient.invalidateQueries({ queryKey: ['docente', 'criterios'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar el criterio.')),
  })

  const guardarEvidencia = useMutation({
    mutationFn: () =>
      docenteApi.evaluacionEvidenciaGuardar({
        id: evidencia?.id,
        grupo_id: grupoId,
        periodo_id: periodoId,
        competencia_id: Number(evidencia?.competencia_id ?? 0),
        criterio_evaluacion_id: Number(evidencia?.criterio_evaluacion_id) || null,
        nombre: evidencia?.nombre ?? '',
        tipo_evaluacion: evidencia?.tipo_evaluacion || null,
        fecha: evidencia?.fecha || null,
      }),
    onSuccess: () => {
      setEvidencia(null)
      setMensaje('Evidencia guardada correctamente.')
      void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudo guardar la evidencia.')),
  })

  const columnasCriterios: DataTableColumn<CriterioEvaluacion>[] = [
    {
      key: 'nombre',
      label: 'Criterio de evaluación',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre}</span>,
    },
    {
      key: 'capacidad',
      label: 'Capacidad',
      render: (fila) => (fila.capacidad_id ? 'Vinculada' : '—'),
    },
  ]

  const columnasEvidencias: DataTableColumn<EvidenciaEvaluacion>[] = [
    {
      key: 'nombre',
      label: 'Evidencia',
      render: (fila) => <span className="font-medium text-gray-900">{fila.nombre}</span>,
    },
    { key: 'criterio', label: 'Criterio', render: (fila) => fila.criterio ?? '—' },
    { key: 'fecha', label: 'Fecha', render: (fila) => fila.fecha ?? '—' },
    { key: 'estado', label: 'Estado', render: (fila) => <Badge>{fila.estado ?? 'borrador'}</Badge> },
  ]

  return (
    <div>
      {mensaje && (
        <div className="mb-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
          {mensaje}
        </div>
      )}

      <QueryState queries={[registro]}>
        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-gray-900">Criterios</h2>
            <Button
              size="sm"
              disabled={competencias.length === 0}
              onClick={() =>
                setCriterio({
                  competencia_id: String(competencias[0]?.competencia_id ?? ''),
                  nombre: '',
                  descripcion: '',
                })
              }
            >
              <Plus size={16} />
              Nuevo criterio
            </Button>
          </div>
          <DataTable
            columns={columnasCriterios}
            rows={criterios}
            rowKey={(fila) => String(fila.criterio_evaluacion_id)}
            emptyTitle="Sin criterios"
            emptyDescription="Define con qué criterios evalúas cada competencia de la sección."
            rowActions={(fila) => (
              <ActionButton
                label="Editar criterio"
                onClick={() =>
                  setCriterio({
                    id: fila.criterio_evaluacion_id,
                    competencia_id: String(
                      competencias.find((item) =>
                        item.criterios.some(
                          (criterioItem) =>
                            criterioItem.criterio_evaluacion_id === fila.criterio_evaluacion_id,
                        ),
                      )?.competencia_id ?? '',
                    ),
                    nombre: fila.nombre,
                    descripcion: fila.descripcion ?? '',
                  })
                }
              >
                <PencilSimple size={16} />
              </ActionButton>
            )}
          />
        </section>

        <section className="mb-6">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-gray-900">Evidencias</h2>
            <Button
              size="sm"
              disabled={competencias.length === 0}
              onClick={() =>
                setEvidencia({
                  nombre: '',
                  competencia_id: String(competencias[0]?.competencia_id ?? ''),
                  criterio_evaluacion_id: '',
                  tipo_evaluacion: 'producto',
                  fecha: new Date().toISOString().slice(0, 10),
                })
              }
            >
              <Plus size={16} />
              Nueva evidencia
            </Button>
          </div>
          <DataTable
            columns={columnasEvidencias}
            rows={evidencias}
            rowKey={(fila) => String(fila.elemento_evaluacion_id)}
            emptyTitle="Sin evidencias"
            emptyDescription="Registra las evidencias que sustentan la evaluación de este periodo."
            rowActions={(fila) => (
              <ActionButton label="Valorar" onClick={() => setValorando(fila)}>
                <PencilSimple size={16} />
              </ActionButton>
            )}
          />
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-gray-900">
            Valoraciones · escala vigesimal (registro auxiliar)
          </h2>
          <p className="mb-2 max-w-prose text-xs text-gray-600">
            La nota de 0 a 20 es un apoyo interno. El nivel oficial (AD, A, B, C) se captura a mano en
            «Notas por competencia»; el sistema no lo calcula.
          </p>
          {evidencias.length === 0 ? (
            <EmptyState
              title="Sin evidencias para valorar"
              description="Crea primero una evidencia y luego registra las valoraciones."
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {evidencias.map((evidenciaItem) => (
                <Button
                  key={evidenciaItem.elemento_evaluacion_id}
                  variant="secondary"
                  size="sm"
                  onClick={() => setValorando(evidenciaItem)}
                >
                  {evidenciaItem.nombre}
                </Button>
              ))}
            </div>
          )}
        </section>
      </QueryState>

      <Modal
        open={criterio !== null}
        title={criterio?.id ? 'Editar criterio' : 'Nuevo criterio'}
        onClose={() => setCriterio(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCriterio(null)}>
              Cancelar
            </Button>
            <Button size="sm" loading={guardarCriterio.isPending} onClick={() => guardarCriterio.mutate()}>
              Guardar
            </Button>
          </>
        }
      >
        {criterio && (
          <div className="grid gap-3">
            <Select
              label="Competencia"
              value={criterio.competencia_id}
              onChange={(evento) =>
                setCriterio({ ...criterio, competencia_id: evento.target.value })
              }
              options={competencias.map((item) => ({
                value: String(item.competencia_id),
                label: item.nombre,
              }))}
            />
            <Input
              label="Criterio"
              value={criterio.nombre}
              onChange={(evento) => setCriterio({ ...criterio, nombre: evento.target.value })}
            />
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Descripción</label>
              <textarea
                rows={3}
                className="w-full rounded-lg border border-gray-500 px-3 py-2 text-sm focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
                value={criterio.descripcion}
                onChange={(evento) =>
                  setCriterio({ ...criterio, descripcion: evento.target.value })
                }
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={evidencia !== null}
        title={evidencia?.id ? 'Editar evidencia' : 'Nueva evidencia'}
        onClose={() => setEvidencia(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEvidencia(null)}>
              Cancelar
            </Button>
            <Button
              size="sm"
              loading={guardarEvidencia.isPending}
              onClick={() => guardarEvidencia.mutate()}
            >
              Guardar
            </Button>
          </>
        }
      >
        {evidencia && (
          <div className="grid gap-3">
            <Input
              label="Nombre de la evidencia"
              value={evidencia.nombre}
              onChange={(evento) => setEvidencia({ ...evidencia, nombre: evento.target.value })}
            />
            <Select
              label="Competencia"
              value={evidencia.competencia_id}
              onChange={(evento) => {
                const id = evento.target.value
                setEvidencia({
                  ...evidencia,
                  competencia_id: id,
                  criterio_evaluacion_id:
                    criterios.find((item) =>
                      competencias.find(
                        (competencia) =>
                          String(competencia.competencia_id) === id &&
                          competencia.criterios.some(
                            (criterioItem) =>
                              criterioItem.criterio_evaluacion_id ===
                              item.criterio_evaluacion_id,
                          ),
                      ),
                    )?.criterio_evaluacion_id?.toString() ?? '',
                })
              }}
              options={competencias.map((item) => ({
                value: String(item.competencia_id),
                label: item.nombre,
              }))}
            />
            <Select
              label="Criterio"
              value={evidencia.criterio_evaluacion_id}
              onChange={(evento) =>
                setEvidencia({ ...evidencia, criterio_evaluacion_id: evento.target.value })
              }
              options={[
                { value: '', label: 'Sin criterio' },
                ...criterios.map((item) => ({
                  value: String(item.criterio_evaluacion_id),
                  label: item.nombre,
                })),
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label="Tipo"
                value={evidencia.tipo_evaluacion}
                onChange={(evento) =>
                  setEvidencia({ ...evidencia, tipo_evaluacion: evento.target.value })
                }
                options={[
                  { value: 'producto', label: 'Producto' },
                  { value: 'observacion', label: 'Observación' },
                  { value: 'examen', label: 'Examen' },
                  { value: 'tarea', label: 'Tarea' },
                ]}
              />
              <Input
                label="Fecha"
                type="date"
                value={evidencia.fecha}
                onChange={(evento) => setEvidencia({ ...evidencia, fecha: evento.target.value })}
              />
            </div>
          </div>
        )}
      </Modal>

      <ModalValoracion
        evidencia={valorando}
        estudiantes={estudiantes}
        onClose={() => setValorando(null)}
        onGuardado={() => {
          setValorando(null)
          setMensaje('Valoraciones guardadas correctamente.')
          void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
        }}
      />
    </div>
  )
}

function ModalValoracion({
  evidencia,
  estudiantes,
  onClose,
  onGuardado,
}: {
  evidencia: EvidenciaEvaluacion | null
  estudiantes: Array<{ estudiante_id: number; nombre_completo: string }>
  onClose: () => void
  onGuardado: () => void
}) {
  const [notas, setNotas] = useState<Record<number, { nota: string; valoracion: string }>>({})
  const [error, setError] = useState('')

  const guardar = useMutation({
    mutationFn: () =>
      docenteApi.evaluacionValoracionGuardar(
        evidencia?.elemento_evaluacion_id ?? 0,
        estudiantes.map((estudiante) => ({
          estudiante_id: estudiante.estudiante_id,
          nota: notas[estudiante.estudiante_id]?.nota
            ? Number(notas[estudiante.estudiante_id].nota)
            : null,
          valoracion: notas[estudiante.estudiante_id]?.valoracion || null,
        })),
      ),
    onSuccess: () => {
      setNotas({})
      setError('')
      onGuardado()
    },
    onError: (apiError) => setError(apiErrorMessage(apiError, 'No se pudieron guardar las valoraciones.')),
  })

  return (
    <Modal
      open={evidencia !== null}
      title={`Valorar · ${evidencia?.nombre ?? ''}`}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button size="sm" loading={guardar.isPending} onClick={() => guardar.mutate()}>
            Guardar valoraciones
          </Button>
        </>
      }
    >
      {evidencia && (
        <div className="space-y-3">
          <p className="max-w-prose text-xs text-gray-600">
            Escala vigesimal de 0 a 20, solo como registro auxiliar. No se convierte a nivel
            automáticamente.
          </p>
          {estudiantes.map((estudiante) => {
            const actual = notas[estudiante.estudiante_id] ?? { nota: '', valoracion: '' }
            return (
              <div
                key={estudiante.estudiante_id}
                className="grid gap-2 rounded-lg border border-gray-100 p-3 sm:grid-cols-[1fr_6rem_2fr]"
              >
                <span className="self-center text-sm text-gray-900">{estudiante.nombre_completo}</span>
                <Input
                  label="Nota"
                  type="number"
                  min={0}
                  max={20}
                  value={actual.nota}
                  onChange={(evento) =>
                    setNotas((prev) => ({
                      ...prev,
                      [estudiante.estudiante_id]: { ...actual, nota: evento.target.value },
                    }))
                  }
                />
                <Input
                  label="Valoración"
                  value={actual.valoracion}
                  onChange={(evento) =>
                    setNotas((prev) => ({
                      ...prev,
                      [estudiante.estudiante_id]: { ...actual, valoracion: evento.target.value },
                    }))
                  }
                />
              </div>
            )
          })}
          {error && <p className="text-sm text-gray-700">{error}</p>}
        </div>
      )}
    </Modal>
  )
}

/** Notas por competencia: escala oficial AD/A/B/C, captura manual. */
function NotasCompetencia({ grupoId, periodoId }: { grupoId: number; periodoId: number }) {
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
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
                  {fila.competencias.map((celdaFila) => (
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
              <p className="mt-1 text-right text-xs text-gray-600 tabular-nums">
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

  return (
    <QueryState queries={[informe]}>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Badge tone={informe.data?.listo_para_cerrar ? 'solid' : 'neutral'}>
          {informe.data?.listo_para_cerrar ? 'Listo para cerrar' : 'Incompleto'}
        </Badge>
        <span className="text-xs text-gray-600">
          {informe.data?.pendientes ?? 0} estudiantes con competencias pendientes de nivel.
        </span>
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
