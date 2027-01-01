import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { SectionCard } from '@/components/ui/SectionCard'
import { QueryState } from '@/features/shared/QueryState'
import { docenteApi } from '@/features/shared/api'
import type { GrupoDocente } from '@/features/shared/api'
import { claseColorNota } from '@/lib/notas'
import {
  construirArbolNotas,
  notaCalculadaNodo,
  promedioFinalBimestre,
} from './notasJerarquia'
import {
  agruparSeccionesDocente,
  FILTROS_SECCIONES_DOCENTE,
  nombreAulaCortaDocente,
  TARJETAS_SECCION_POR_PAGINA,
} from './navigation'

/**
 * Informes académicos del docente: resultados por estudiante y competencia
 * del grupo y bimestre seleccionados (reutiliza los datos de evaluación).
 */
export function InformesAcademicosPage() {
  const [params, setParams] = useSearchParams()
  const grupoId = Number(params.get('grupo')) || 0
  const periodoId = Number(params.get('periodo')) || 0
  const filtroSolicitado = params.get('seccionesTab')
  const filtro = FILTROS_SECCIONES_DOCENTE.some((item) => item.id === filtroSolicitado)
    ? filtroSolicitado!
    : 'primaria'
  const [paginaSeleccionada, setPaginaSeleccionada] = useState({
    filtro: 'primaria',
    pagina: 1,
  })
  const pagina = paginaSeleccionada.filtro === filtro ? paginaSeleccionada.pagina : 1
  const setPagina = (nuevaPagina: number) => {
    setPaginaSeleccionada({ filtro, pagina: nuevaPagina })
  }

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

  function cambiarFiltro(valor: string) {
    const siguiente = new URLSearchParams(params)
    siguiente.set('seccionesTab', valor)
    siguiente.delete('grupo')
    siguiente.delete('periodo')
    setParams(siguiente)
  }

  const tarjetas = agruparSeccionesDocente(
    filtro === 'tutorados'
      ? (grupos.data ?? []).filter((item) => item.es_tutor)
      : (grupos.data ?? []).filter(
          (item) =>
            item.es_tutor === false &&
            (filtro === 'primaria'
              ? /Primaria/i.test(item.aula)
              : /Secundaria/i.test(item.aula)),
        ),
  )
  const ultimaPagina = Math.max(
    1,
    Math.ceil(tarjetas.length / TARJETAS_SECCION_POR_PAGINA),
  )
  const paginaVisible = Math.min(pagina, ultimaPagina)
  const tarjetasPagina = tarjetas.slice(
    (paginaVisible - 1) * TARJETAS_SECCION_POR_PAGINA,
    paginaVisible * TARJETAS_SECCION_POR_PAGINA,
  )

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
            {!grupo ? (
              <Select
                label="Filtrar secciones"
                labelHidden
                containerClassName="w-44"
                value={filtro}
                onChange={(evento) => cambiarFiltro(evento.target.value)}
                options={FILTROS_SECCIONES_DOCENTE.map((item) => ({
                  value: item.id,
                  label: item.label,
                }))}
              />
            ) : (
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
            )}
          </div>
        }
      />

      <QueryState queries={[grupos, periodos]}>
        {!grupo ? (
          tarjetas.length === 0 ? (
            <EmptyState
              title={filtro === 'tutorados' ? 'Sin aulas tutoradas' : 'Sin cursos asignados'}
            />
          ) : (
            <div className="mt-4 lg:mt-0">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {tarjetasPagina.map((tarjeta) => (
                  <SectionCard
                    key={tarjeta.key}
                    title={`Aula: ${nombreAulaCortaDocente(tarjeta.aula)}`}
                    metaLine={
                      <div className="flex min-w-0 flex-col gap-1">
                        <span className="block truncate font-medium text-gray-700">
                          {tarjeta.curso}
                        </span>
                        <span className="block truncate">{tarjeta.totalEstudiantes} alumnos</span>
                      </div>
                    }
                    leftAction={
                      <button
                        type="button"
                        onClick={() => cambiar('grupo', String(tarjeta.grupos[0].grupo_id))}
                        className="text-xs font-medium text-gray-700 hover:text-gray-900"
                      >
                        Ver informe →
                      </button>
                    }
                    rightAction={null}
                  />
                ))}
              </div>
              <Pagination
                pagination={{
                  total: tarjetas.length,
                  perPage: TARJETAS_SECCION_POR_PAGINA,
                  currentPage: paginaVisible,
                  lastPage: ultimaPagina,
                  from: (paginaVisible - 1) * TARJETAS_SECCION_POR_PAGINA + 1,
                  to: Math.min(paginaVisible * TARJETAS_SECCION_POR_PAGINA, tarjetas.length),
                }}
                onPageChange={setPagina}
                loading={grupos.isFetching}
              />
            </div>
          )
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
