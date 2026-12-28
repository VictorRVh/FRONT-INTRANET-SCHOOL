import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { QueryState } from '@/features/shared/QueryState'
import { docenteApi } from '@/features/shared/api'
import type { GrupoDocente } from '@/features/shared/api'
import { claseColorNota } from '@/lib/notas'
import {
  construirArbolNotas,
  notaCalculadaNodo,
  promedioFinalBimestre,
} from './notasJerarquia'

/**
 * Informes académicos del docente: resultados por estudiante y competencia
 * del grupo y bimestre seleccionados (reutiliza los datos de evaluación).
 */
export function InformesAcademicosPage() {
  const [params, setParams] = useSearchParams()
  const grupoId = Number(params.get('grupo')) || 0
  const periodoId = Number(params.get('periodo')) || 0

  const grupos = useQuery({ queryKey: ['docente', 'grupos'], queryFn: docenteApi.grupos })
  const periodos = useQuery({ queryKey: ['docente', 'periodos'], queryFn: docenteApi.periodos })
  const grupo = (grupos.data ?? []).find((item) => item.grupo_id === grupoId)
  const periodoActivo =
    periodoId > 0
      ? periodoId
      : (periodos.data?.find((item) => !item.vencido)?.periodo_id ?? 0)

  function cambiar(clave: string, valor: string) {
    const siguiente = new URLSearchParams(params)
    if (valor) siguiente.set(clave, valor)
    else siguiente.delete(clave)
    setParams(siguiente)
  }

  return (
    <div>
      <PageHeader
        title="Informes académicos"
        description={
          grupo
            ? [grupo.area_curricular, grupo.curso, grupo.aula].filter(Boolean).join(' · ')
            : 'Consulta los resultados académicos de tus estudiantes.'
        }
        action={
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Select
              label="Curso y sección"
              labelHidden
              containerClassName="w-full sm:w-64"
              value={grupo ? String(grupoId) : ''}
              onChange={(evento) => cambiar('grupo', evento.target.value)}
              options={[
                { value: '', label: 'Elige curso y sección' },
                ...(grupos.data ?? []).map((item) => ({
                  value: String(item.grupo_id),
                  label: [item.area_curricular, item.curso, item.aula].filter(Boolean).join(' · '),
                })),
              ]}
            />
            <Select
              label="Bimestre"
              labelHidden
              containerClassName="w-52"
              value={periodoActivo || ''}
              onChange={(evento) => cambiar('periodo', evento.target.value)}
              options={[
                { value: '', label: 'Seleccione bimestre' },
                ...(periodos.data ?? []).map((periodo) => ({
                  value: String(periodo.periodo_id),
                  label: periodo.vencido ? `${periodo.nombre} · cerrado` : periodo.nombre,
                })),
              ]}
            />
          </div>
        }
      />

      <QueryState queries={[grupos, periodos]}>
        {!grupo ? (
          <EmptyState
            title={(grupos.data ?? []).length === 0 ? 'Sin cursos asignados' : 'Elige curso y sección'}
          />
        ) : periodoActivo === 0 ? (
          <EmptyState title="Sin periodo activo" />
        ) : (
          <ContenidoInforme
            key={`${grupo.grupo_id}-${periodoActivo}`}
            grupo={grupo}
            periodoId={periodoActivo}
          />
        )}
      </QueryState>
    </div>
  )
}

function ContenidoInforme({ grupo, periodoId }: { grupo: GrupoDocente; periodoId: number }) {
  const registro = useQuery({
    queryKey: ['docente', 'informe-registro', grupo.grupo_id, periodoId],
    queryFn: () => docenteApi.evaluacionRegistro(grupo.grupo_id, periodoId),
  })
  const ajustes = useQuery({
    queryKey: ['docente', 'informe-ajustes', grupo.grupo_id, periodoId],
    queryFn: () => docenteApi.evaluacionAjustes(grupo.grupo_id, periodoId),
  })

  const evidencias = registro.data?.evidencias ?? []
  const estudiantes = registro.data?.estudiantes ?? []
  const programaciones = ajustes.data?.programaciones ?? []
  const arbol = construirArbolNotas(evidencias, programaciones)

  const notas = new Map<string, number | null>()
  for (const evidencia of evidencias) {
    for (const valoracion of evidencia.valoraciones) {
      notas.set(
        `${evidencia.elemento_evaluacion_id}-${valoracion.estudiante_id}`,
        valoracion.nota,
      )
    }
  }

  function notaDe(estudianteId: number, elementoId: number): number | null {
    return notas.get(`${elementoId}-${estudianteId}`) ?? null
  }

  function formatear(valor: number | null): string {
    if (valor === null) return '—'
    return Number.isInteger(valor) ? String(valor) : valor.toFixed(2).replace(/0$/, '')
  }

  return (
    <QueryState queries={[registro, ajustes]}>
      {arbol.length === 0 ? (
        <EmptyState
          title="Sin competencias evaluadas"
          description="Configura y califica competencias en Registro de notas para este bimestre."
        />
      ) : estudiantes.length === 0 ? (
        <EmptyState title="Sin estudiantes matriculados" />
      ) : (
        <>
          <p className="mb-3 text-xs text-gray-600">
            {estudiantes.length} estudiantes · {arbol.length} competencias evaluadas ·{' '}
            {registro.data?.periodo ?? 'Bimestre'}
          </p>
          <div className="w-full overflow-x-auto rounded-md border border-gray-200 bg-white">
            <table className="w-full border-collapse text-left text-[11px] leading-tight">
              <thead>
                <tr className="bg-gray-50">
                  <th className="w-8 border-b border-gray-200 px-1 py-2 text-center font-semibold text-gray-700">
                    N.º
                  </th>
                  <th className="whitespace-nowrap border-b border-gray-200 px-2 py-2 text-left font-semibold text-gray-700">
                    Estudiante
                  </th>
                  {arbol.map((competencia) => (
                    <th
                      key={competencia.clave}
                      title={competencia.nombre}
                      scope="col"
                      className="max-w-36 border-b border-l border-gray-200 px-1.5 py-2 text-center align-bottom font-semibold break-words text-gray-700"
                    >
                      {competencia.nombre}
                    </th>
                  ))}
                  <th className="border-b border-l border-gray-200 bg-gray-50 px-2 py-2 text-center font-semibold text-gray-700">
                    Promedio final
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {estudiantes.map((estudiante, indice) => {
                  const promedio = promedioFinalBimestre(arbol, (elementoId) =>
                    notaDe(estudiante.estudiante_id, elementoId),
                  )
                  return (
                    <tr key={estudiante.estudiante_id} className="hover:bg-gray-50">
                      <td className="px-1 py-1.5 text-center tabular-nums text-gray-700">
                        {indice + 1}
                      </td>
                      <td className="whitespace-nowrap px-2 py-1.5 font-medium text-gray-900">
                        {estudiante.nombre_completo}
                      </td>
                      {arbol.map((competencia) => {
                        const nota = notaCalculadaNodo(competencia, (elementoId) =>
                          notaDe(estudiante.estudiante_id, elementoId),
                        )
                        return (
                          <td
                            key={competencia.clave}
                            className="border-l border-gray-200 px-1.5 py-1.5 text-center"
                          >
                            <span className={`tabular-nums ${claseColorNota(nota)}`}>
                              {formatear(nota)}
                            </span>
                          </td>
                        )
                      })}
                      <td className="border-l border-gray-200 bg-gray-50 px-2 py-1.5 text-center">
                        <span className={`font-semibold tabular-nums ${claseColorNota(promedio)}`}>
                          {formatear(promedio)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </QueryState>
  )
}
