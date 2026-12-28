import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import { docenteApi } from '@/features/shared/api'
import type {
  EvaluacionEnfoqueItem,
  MatrizEnfoquesTransversales,
  ValoracionEnfoque,
} from '@/features/shared/api'

const ESCALA: ValoracionEnfoque[] = ['AD', 'A', 'B', 'C']

const LEYENDA_ESCALA: Array<[ValoracionEnfoque, string]> = [
  ['AD', 'Logro destacado'],
  ['A', 'Logro esperado'],
  ['B', 'En proceso'],
  ['C', 'En inicio'],
]

function claveCelda(estudianteId: number, enfoqueId: number): string {
  return `${estudianteId}-${enfoqueId}`
}

function mapaGuardadas(evaluaciones: EvaluacionEnfoqueItem[]): Map<string, ValoracionEnfoque> {
  const mapa = new Map<string, ValoracionEnfoque>()
  for (const evaluacion of evaluaciones) {
    if (evaluacion.valoracion) {
      mapa.set(claveCelda(evaluacion.estudiante_id, evaluacion.enfoque_id), evaluacion.valoracion)
    }
  }
  return mapa
}

/**
 * Evaluación de Enfoques Transversales (cargo Tutor): matriz independiente de
 * áreas y cursos, por aula, bimestre, estudiante y enfoque transversal.
 */
export function TutorEnfoquesPage() {
  const [params, setParams] = useSearchParams()
  const aulasQuery = useQuery({
    queryKey: ['docente', 'tutor-aulas'],
    queryFn: docenteApi.tutorEnfoquesAulas,
  })
  const aulas = aulasQuery.data ?? []
  const aulaParam = Number(params.get('aula')) || 0
  const aula = aulas.find((item) => item.aula_id === aulaParam) ?? aulas[0]

  const periodos = aula?.periodos ?? []
  const periodoParam = Number(params.get('periodo')) || 0
  const periodo =
    periodos.find((item) => item.periodo_id === periodoParam) ??
    periodos.find((item) => !item.vencido) ??
    periodos[0]

  const aulaId = aula?.aula_id ?? 0
  const periodoId = periodo?.periodo_id ?? 0

  function cambiarAula(valor: string) {
    const siguiente = new URLSearchParams(params)
    siguiente.set('aula', valor)
    siguiente.delete('periodo')
    setParams(siguiente)
  }

  function cambiarPeriodo(valor: string) {
    const siguiente = new URLSearchParams(params)
    siguiente.set('periodo', valor)
    setParams(siguiente)
  }

  return (
    <div>
      <PageHeader
        title="Evaluación de Enfoques Transversales"
        description={aula ? `Tutor · ${aula.nombre}` : 'Tutor'}
        action={
          aulas.length > 0 ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {aulas.length > 1 && (
                <Select
                  label="Aula"
                  labelHidden
                  containerClassName="w-full sm:w-56"
                  value={aula ? String(aula.aula_id) : ''}
                  onChange={(evento) => cambiarAula(evento.target.value)}
                  options={aulas.map((item) => ({
                    value: String(item.aula_id),
                    label: item.nombre,
                  }))}
                />
              )}
              <Select
                label="Bimestre"
                labelHidden
                containerClassName="w-56"
                value={periodo ? String(periodo.periodo_id) : ''}
                onChange={(evento) => cambiarPeriodo(evento.target.value)}
                options={periodos.map((item) => ({
                  value: String(item.periodo_id),
                  label: item.vencido ? `${item.nombre} · cerrado` : item.nombre,
                }))}
              />
            </div>
          ) : null
        }
      />

      <QueryState queries={[aulasQuery]}>
        {aulas.length === 0 ? (
          <EmptyState
            title="Sin aula asignada como tutor"
            description="Cuando seas asignado como tutor de un aula, aquí podrás registrar la evaluación de enfoques transversales."
          />
        ) : aulaId === 0 || periodoId === 0 ? (
          <EmptyState
            title="Sin bimestre activo"
            description="El año lectivo del aula no tiene bimestres activos."
          />
        ) : (
          <MatrizEnfoques key={`${aulaId}-${periodoId}`} aulaId={aulaId} periodoId={periodoId} />
        )}
      </QueryState>
    </div>
  )
}

function MatrizEnfoques({ aulaId, periodoId }: { aulaId: number; periodoId: number }) {
  const matrizQuery = useQuery({
    queryKey: ['docente', 'tutor-enfoques-matriz', aulaId, periodoId],
    queryFn: () => docenteApi.tutorEnfoquesMatriz(aulaId, periodoId),
  })

  return (
    <QueryState queries={[matrizQuery]}>
      {matrizQuery.data ? (
        <ContenidoMatriz aulaId={aulaId} periodoId={periodoId} datos={matrizQuery.data} />
      ) : null}
    </QueryState>
  )
}

function ContenidoMatriz({
  aulaId,
  periodoId,
  datos,
}: {
  aulaId: number
  periodoId: number
  datos: MatrizEnfoquesTransversales
}) {
  const queryClient = useQueryClient()
  const [guardadas, setGuardadas] = useState<Map<string, ValoracionEnfoque>>(() =>
    mapaGuardadas(datos.evaluaciones),
  )
  const [borrador, setBorrador] = useState<Record<string, string>>({})
  const [mensaje, setMensaje] = useState('')

  const clavesSucias = Object.keys(borrador).filter(
    (clave) => borrador[clave] !== (guardadas.get(clave) ?? ''),
  )

  function valorCelda(estudianteId: number, enfoqueId: number): string {
    const clave = claveCelda(estudianteId, enfoqueId)
    return borrador[clave] ?? guardadas.get(clave) ?? ''
  }

  const guardar = useMutation({
    mutationFn: () =>
      docenteApi.tutorEnfoquesGuardar(
        aulaId,
        periodoId,
        clavesSucias.map((clave) => {
          const [estudianteId, enfoqueId] = clave.split('-').map(Number)
          const valor = borrador[clave]
          return {
            estudiante_id: estudianteId,
            enfoque_id: enfoqueId,
            valoracion: valor ? (valor as ValoracionEnfoque) : null,
          }
        }),
      ),
    onSuccess: () => {
      const siguientes = new Map(guardadas)
      for (const clave of clavesSucias) {
        const valor = borrador[clave]
        if (valor) siguientes.set(clave, valor as ValoracionEnfoque)
        else siguientes.delete(clave)
      }
      setGuardadas(siguientes)
      setBorrador({})
      setMensaje('Calificaciones guardadas.')
      void queryClient.invalidateQueries({
        queryKey: ['docente', 'tutor-enfoques-matriz', aulaId, periodoId],
      })
    },
    onError: (error) =>
      setMensaje(apiErrorMessage(error, 'No se pudieron guardar las calificaciones.')),
  })

  if (datos.estudiantes.length === 0) {
    return (
      <EmptyState
        title="Sin estudiantes matriculados"
        description="El aula no tiene estudiantes con matrícula activa."
      />
    )
  }

  if (datos.enfoques.length === 0) {
    return (
      <EmptyState
        title="Sin enfoques transversales"
        description="No hay enfoques transversales activos en el catálogo."
      />
    )
  }

  const totalCeldas = datos.estudiantes.length * datos.enfoques.length
  const calificadas = datos.estudiantes.reduce(
    (total, estudiante) =>
      total +
      datos.enfoques.filter(
        (enfoque) => valorCelda(estudiante.estudiante_id, enfoque.enfoque_id) !== '',
      ).length,
    0,
  )

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 text-xs text-gray-600">
          <span className="font-semibold text-gray-900">{datos.tutor.nombre}</span>
          {' · '}
          {datos.periodo.nombre}
          {datos.periodo.fecha_inicio && datos.periodo.fecha_fin && (
            <> ({datos.periodo.fecha_inicio} al {datos.periodo.fecha_fin})</>
          )}
        </p>
        <Button
          size="sm"
          loading={guardar.isPending}
          disabled={clavesSucias.length === 0}
          onClick={() => {
            setMensaje('')
            guardar.mutate()
          }}
        >
          {clavesSucias.length > 0
            ? `Guardar cambios (${clavesSucias.length})`
            : 'Guardar cambios'}
        </Button>
      </div>

      {mensaje && (
        <p role="status" className="mb-3 text-xs text-gray-700">
          {mensaje}
        </p>
      )}

      <div className="w-full overflow-x-auto rounded-md border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left text-[11px] leading-tight">
          <thead>
            <tr className="bg-gray-50">
              <th
                scope="col"
                className="w-8 border-b border-gray-200 px-1 py-1.5 text-center align-middle font-semibold text-gray-700"
              >
                N.º
              </th>
              <th
                scope="col"
                className="whitespace-nowrap border-b border-gray-200 px-2 py-1.5 text-left align-middle font-semibold text-gray-700"
              >
                Estudiante
              </th>
              {datos.enfoques.map((enfoque) => (
                <th
                  key={enfoque.enfoque_id}
                  scope="col"
                  title={enfoque.nombre}
                  className="max-w-32 border-b border-l border-gray-200 px-1 py-1.5 text-center align-bottom font-semibold text-gray-700"
                >
                  <span className="block text-[10px] font-normal tabular-nums text-gray-500">
                    {String(enfoque.orden).padStart(2, '0')}
                  </span>
                  <span className="block break-words">{enfoque.nombre}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {datos.estudiantes.map((estudiante, indice) => (
              <tr key={estudiante.estudiante_id} className="hover:bg-gray-50">
                <td className="px-1 py-1 text-center tabular-nums text-gray-700">
                  {indice + 1}
                </td>
                <td className="whitespace-nowrap px-2 py-1 font-medium text-gray-900">
                  {estudiante.nombre_completo}
                </td>
                {datos.enfoques.map((enfoque) => {
                  const clave = claveCelda(estudiante.estudiante_id, enfoque.enfoque_id)
                  const sucia = clavesSucias.includes(clave)
                  const valor = valorCelda(estudiante.estudiante_id, enfoque.enfoque_id)
                  return (
                    <td
                      key={enfoque.enfoque_id}
                      className="border-l border-gray-200 px-1 py-0.5 text-center align-middle"
                    >
                      <select
                        aria-label={`Calificación de ${estudiante.nombre_completo} en ${enfoque.nombre}`}
                        value={valor}
                        onChange={(evento) => {
                          const siguiente = evento.target.value
                          const base = guardadas.get(clave) ?? ''
                          setBorrador((previo) => {
                            const copia = { ...previo }
                            if (siguiente === base) delete copia[clave]
                            else copia[clave] = siguiente
                            return copia
                          })
                          setMensaje('')
                        }}
                        className={`h-6 w-16 rounded-sm border bg-white px-0.5 text-center text-[11px] font-semibold text-gray-900 focus:outline-1 focus:outline-gray-500 ${
                          sucia ? 'border-gray-900 bg-gray-100' : 'border-gray-400'
                        }`}
                      >
                        <option value="">—</option>
                        {ESCALA.map((valoracion) => (
                          <option key={valoracion} value={valoracion}>
                            {valoracion}
                          </option>
                        ))}
                      </select>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-600">
        <p className="flex flex-wrap gap-x-3 gap-y-1">
          {LEYENDA_ESCALA.map(([sigla, texto]) => (
            <span key={sigla}>
              <span className="font-semibold text-gray-900">{sigla}</span> = {texto}
            </span>
          ))}
        </p>
        <p className="tabular-nums">
          Calificadas: {calificadas} de {totalCeldas}
        </p>
      </div>
    </div>
  )
}
