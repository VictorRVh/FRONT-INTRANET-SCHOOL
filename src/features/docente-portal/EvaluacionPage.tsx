import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { SectionCard } from '@/components/ui/SectionCard'
import { QueryState } from '@/features/shared/QueryState'
import { apiErrorMessage } from '@/lib/http'
import {
  claseColorNota,
  NOTA_MAXIMA,
  NOTA_MINIMA,
  parseNota,
  sanearEntradaNota,
} from '@/lib/notas'
import { docenteApi } from '@/features/shared/api'
import type { GrupoDocente } from '@/features/shared/api'
import { ConfiguracionEvaluacionModal } from './ConfiguracionEvaluacionModal'
import { SelectorCompetencias } from './SelectorCompetencias'
import {
  agruparSeccionesDocente,
  FILTROS_SECCIONES_DOCENTE,
  TARJETAS_SECCION_POR_PAGINA,
  nombreAulaCortaDocente,
} from './navigation'
import {
  columnasNotas,
  construirArbolNotas,
  contarColumnas,
  etiquetaNodo,
  nodosSinElementoParaPreparar,
  notaCalculadaNodo,
  padresAfectados,
  promedioFinalBimestre,
  profundidadArbol,
} from './notasJerarquia'
import type { NodoNota } from './notasJerarquia'

/** Notas: evaluar estudiantes y configurar la estructura de evaluación. */
export function EvaluacionPage({
  embedded = false,
}: { embedded?: boolean } = {}) {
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
  const gruposTutor = useQuery({
    queryKey: ['docente', 'grupos-tutor'],
    queryFn: docenteApi.gruposTutor,
  })
  const periodos = useQuery({ queryKey: ['docente', 'periodos'], queryFn: docenteApi.periodos })
  const gruposPropios = grupos.data ?? []
  const idsPropios = new Set(gruposPropios.map((item) => item.grupo_id))
  const gruposTutorDisponibles = (gruposTutor.data ?? []).filter(
    (item) => !idsPropios.has(item.grupo_id),
  )
  const gruposDisponibles = [
    ...gruposPropios,
    ...gruposTutorDisponibles,
  ]
  const grupo = gruposDisponibles.find((item) => item.grupo_id === grupoId)

  function cambiarFiltro(valor: string) {
    const siguiente = new URLSearchParams(params)
    siguiente.set('seccionesTab', valor)
    siguiente.delete('grupo')
    setParams(siguiente)
  }

  const fuenteNotas =
    filtro === 'tutorados'
      ? gruposDisponibles.filter((item) => item.es_tutor)
      : gruposPropios
  const tarjetasNotas = agruparSeccionesDocente(fuenteNotas).filter((tarjeta) =>
    filtro === 'tutorados'
      ? tarjeta.esTutor
      : tarjeta.nivel.toLowerCase() === filtro,
  )
  const nivelesNotas =
    filtro === 'tutorados'
      ? ['Primaria', 'Secundaria', 'Sin nivel']
      : [filtro === 'primaria' ? 'Primaria' : 'Secundaria']
  const ultimaPaginaNotas = Math.max(
    1,
    Math.ceil(tarjetasNotas.length / TARJETAS_SECCION_POR_PAGINA),
  )
  const paginaNotasVisible = Math.min(pagina, ultimaPaginaNotas)
  const tarjetasNotasPagina = tarjetasNotas.slice(
    (paginaNotasVisible - 1) * TARJETAS_SECCION_POR_PAGINA,
    paginaNotasVisible * TARJETAS_SECCION_POR_PAGINA,
  )

  const periodoActivo =
    periodoId > 0 ? periodoId : (periodos.data?.find((item) => !item.vencido)?.periodo_id ?? 0)

  function abrirGrupo(grupoSeleccionado: GrupoDocente) {
    const siguiente = new URLSearchParams(params)
    siguiente.set('grupo', String(grupoSeleccionado.grupo_id))
    if (periodoActivo > 0) siguiente.set('periodo', String(periodoActivo))
    setParams(siguiente)
  }

  function cambiarPeriodo(valor: string) {
    const siguiente = new URLSearchParams(params)
    if (valor) siguiente.set('periodo', valor)
    else siguiente.delete('periodo')
    setParams(siguiente)
  }

  const selectorPeriodo = (
    <Select
      label="Bimestre"
      labelHidden
      containerClassName="w-56"
      value={periodoActivo || ''}
      onChange={(evento) => cambiarPeriodo(evento.target.value)}
      options={[
        { value: '', label: 'Seleccione bimestre' },
        ...(periodos.data ?? []).map((periodo) => ({
          value: String(periodo.periodo_id),
          label: periodo.vencido ? `${periodo.nombre} · cerrado` : periodo.nombre,
        })),
      ]}
    />
  )

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="Notas"
          description={
            grupo
              ? [grupo.area_curricular, grupo.curso, grupo.aula].filter(Boolean).join(' · ')
              : undefined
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
              ) : selectorPeriodo}
            </div>
          }
        />
      )}

      <QueryState queries={[grupos, periodos]}>
        {!grupo ? (
          gruposDisponibles.length === 0 ? (
            <EmptyState title="Sin cursos asignados" />
          ) : (
            <>
              {tarjetasNotas.length === 0 ? (
                <EmptyState
                  title={filtro === 'tutorados' ? 'Sin aulas tutoradas' : 'Sin cursos asignados'}
                />
              ) : (
                <div className="mt-4 lg:mt-0">
                  <div className="space-y-6">
                    {nivelesNotas.map((nivel) => {
                      const tarjetasNivel = tarjetasNotasPagina.filter(
                        (tarjeta) => tarjeta.nivel === nivel,
                      )
                      if (tarjetasNivel.length === 0) return null
                      return (
                        <section key={nivel}>
                          {filtro === 'tutorados' && (
                            <h2 className="mb-4 text-base font-semibold text-gray-900">{nivel}</h2>
                          )}
                          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {tarjetasNivel.map((tarjeta) => (
                              <SectionCard
                                key={tarjeta.key}
                                title={`Aula: ${nombreAulaCortaDocente(tarjeta.aula)}`}
                                metaLine={
                                  <div className="flex min-w-0 flex-col gap-1">
                                    <span className="block truncate font-medium text-gray-700">
                                      {tarjeta.curso}
                                    </span>
                                    <span className="block truncate">
                                      {tarjeta.totalEstudiantes} alumnos
                                    </span>
                                  </div>
                                }
                                leftAction={
                                  <button
                                    type="button"
                                    onClick={() => abrirGrupo(tarjeta.grupos[0])}
                                    className="text-xs font-medium text-gray-700 hover:text-gray-900"
                                  >
                                    Ver notas →
                                  </button>
                                }
                                rightAction={null}
                              />
                            ))}
                          </div>
                        </section>
                      )
                    })}
                  </div>
                  <Pagination
                    pagination={{
                      total: tarjetasNotas.length,
                      perPage: TARJETAS_SECCION_POR_PAGINA,
                      currentPage: paginaNotasVisible,
                      lastPage: ultimaPaginaNotas,
                      from: (paginaNotasVisible - 1) * TARJETAS_SECCION_POR_PAGINA + 1,
                      to: Math.min(
                        paginaNotasVisible * TARJETAS_SECCION_POR_PAGINA,
                        tarjetasNotas.length,
                      ),
                    }}
                    onPageChange={setPagina}
                    loading={grupos.isFetching}
                  />
                </div>
              )}
            </>
          )
        ) : periodoActivo === 0 ? (
          <EmptyState title="Sin periodo activo" />
        ) : (
          <EvaluarEstudiantes
            key={`${grupo.grupo_id}-${periodoActivo}`}
            grupo={grupo}
            periodoId={periodoActivo}
            embedded={embedded}
            selectorPeriodo={selectorPeriodo}
          />
        )}
      </QueryState>
    </div>
  )
}

function claveCelda(elementoId: number, estudianteId: number): string {
  return `${elementoId}-${estudianteId}`
}

function EvaluarEstudiantes({
  grupo,
  periodoId,
  embedded,
  selectorPeriodo,
}: {
  grupo: GrupoDocente
  periodoId: number
  embedded: boolean
  selectorPeriodo: ReactNode
}) {
  const queryClient = useQueryClient()
  const [borrador, setBorrador] = useState<Record<string, string>>({})
  const [mensaje, setMensaje] = useState('')
  const [configAbierta, setConfigAbierta] = useState(false)

  const registro = useQuery({
    queryKey: ['docente', 'evaluacion-registro', grupo.grupo_id, periodoId],
    queryFn: () => docenteApi.evaluacionRegistro(grupo.grupo_id, periodoId),
  })

  const ajustes = useQuery({
    queryKey: ['docente', 'evaluacion-ajustes', grupo.grupo_id, periodoId],
    queryFn: () => docenteApi.evaluacionAjustes(grupo.grupo_id, periodoId),
  })

  const evidencias = registro.data?.evidencias ?? []
  const estudiantes = registro.data?.estudiantes ?? []
  const programaciones = ajustes.data?.programaciones ?? []
  const competenciasSeleccionadas = programaciones.filter(
    (programacion) => programacion.seleccionada,
  )
  const esTransversalCompetencia = new Map(
    programaciones.map((programacion) => [
      programacion.competencia_id,
      Boolean(programacion.es_transversal),
    ]),
  )
  const arbol = [...construirArbolNotas(evidencias, programaciones)].sort(
    (a, b) =>
      Number(esTransversalCompetencia.get(a.competenciaId ?? -1) ?? false) -
      Number(esTransversalCompetencia.get(b.competenciaId ?? -1) ?? false),
  )
  const columnas = columnasNotas(arbol)
  const profundidad = profundidadArbol(arbol)
  const evidenciasPorElemento = new Map(
    evidencias.map((evidencia) => [evidencia.elemento_evaluacion_id, evidencia]),
  )

  const pendientesPreparar = nodosSinElementoParaPreparar(arbol)
  const clavePendientesPreparar = pendientesPreparar
    .map((nodo) => nodo.clave)
    .join('|')
  const intentosPreparar = useRef(new Set<string>())

  useEffect(() => {
    if (!clavePendientesPreparar) return
    const pendientes = pendientesPreparar.filter(
      (nodo) => !intentosPreparar.current.has(nodo.clave),
    )
    if (pendientes.length === 0) return

    for (const nodo of pendientes) intentosPreparar.current.add(nodo.clave)
    let activo = true

    async function prepararElementos() {
      try {
        for (const nodo of pendientes) {
          if (!activo) return
          if (
            nodo.tipo === 'capacidad' &&
            nodo.capacidadId !== null &&
            nodo.competenciaId !== null
          ) {
            await docenteApi.evaluacionCapacidadGuardar({
              id: nodo.capacidadId,
              grupo_id: grupo.grupo_id,
              periodo_id: periodoId,
              competencia_id: nodo.competenciaId,
              nombre: nodo.nombre,
              abreviatura: nodo.abreviatura,
              peso: nodo.peso,
            })
          } else if (
            nodo.tipo === 'desempeno' &&
            nodo.desempenoId !== null &&
            nodo.capacidadId !== null
          ) {
            await docenteApi.evaluacionDesempenoGuardar({
              id: nodo.desempenoId,
              grupo_id: grupo.grupo_id,
              periodo_id: periodoId,
              capacidad_id: nodo.capacidadId,
              nombre: nodo.nombre,
              abreviatura: nodo.abreviatura,
              peso: nodo.peso,
            })
          } else if (
            nodo.tipo === 'instrumento' &&
            nodo.instrumentoId !== null &&
            nodo.desempenoId !== null
          ) {
            await docenteApi.evaluacionInstrumentoGuardar({
              id: nodo.instrumentoId,
              grupo_id: grupo.grupo_id,
              periodo_id: periodoId,
              desempeno_id: nodo.desempenoId,
              nombre: nodo.nombre,
              abreviatura: nodo.abreviatura,
              peso: nodo.peso,
            })
          }
        }
        if (activo) {
          await queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
        }
      } catch (error) {
        if (activo) {
          setMensaje(
            apiErrorMessage(error, 'No se pudo preparar la estructura de evaluación.'),
          )
        }
      }
    }

    void prepararElementos()
    return () => {
      activo = false
    }
    // Solo debe ejecutarse cuando cambia la lista de nodos pendientes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clavePendientesPreparar])

  const guardadas = new Map<string, number | null>()
  for (const evidencia of evidencias) {
    for (const valoracion of evidencia.valoraciones) {
      guardadas.set(
        claveCelda(evidencia.elemento_evaluacion_id, valoracion.estudiante_id),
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
    return parseNota(textoCelda(elementoId, estudianteId))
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

  const guardar = useMutation({
    mutationFn: async () => {
      const elementoIds = [
        ...new Set(clavesSucias.map((clave) => Number(clave.split('-')[0]))),
      ]
      const padres = padresAfectados(arbol, new Set(elementoIds))
      let guardados = 0

      function itemsParaElemento(
        elementoId: number,
        notaDeEstudiante: (estudianteId: number) => number | null,
      ) {
        const evaluacion = evidenciasPorElemento.get(elementoId)
        return estudiantes.map((estudiante) => ({
          estudiante_id: estudiante.estudiante_id,
          nota: notaDeEstudiante(estudiante.estudiante_id),
          valoracion:
            evaluacion?.valoraciones.find(
              (valoracion) => valoracion.estudiante_id === estudiante.estudiante_id,
            )?.valoracion ?? null,
        }))
      }

      for (const elementoId of elementoIds) {
        const items = itemsParaElemento(elementoId, (estudianteId) =>
          notaCelda(elementoId, estudianteId),
        )
        await docenteApi.evaluacionValoracionGuardar(elementoId, items)
        guardados += 1
      }

      for (const padre of padres) {
        const elementoId = padre.elementoId
        if (elementoId === null) continue
        const items = itemsParaElemento(elementoId, (estudianteId) =>
          notaCalculadaNodo(padre, (hijoId) => notaCelda(hijoId, estudianteId)),
        )
        const cambio = estudiantes.some((estudiante) => {
          const guardada = guardadas.get(claveCelda(elementoId, estudiante.estudiante_id))
          const calculada =
            items.find((item) => item.estudiante_id === estudiante.estudiante_id)?.nota ?? null
          return calculada !== (guardada ?? null)
        })
        if (!cambio) continue
        await docenteApi.evaluacionValoracionGuardar(elementoId, items)
        guardados += 1
      }

      return guardados
    },
    onSuccess: (cantidad) => {
      setBorrador({})
      setMensaje(
        cantidad === 0
          ? 'No hay cambios por guardar.'
          : 'Calificaciones guardadas.',
      )
      void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
    },
    onError: (error) => setMensaje(apiErrorMessage(error, 'No se pudieron guardar las notas.')),
  })

  function guardarCambios() {
    for (const clave of clavesSucias) {
      const texto = borrador[clave].trim()
      if (texto === '') continue
      const valor = Number(texto)
      if (!Number.isFinite(valor) || valor < NOTA_MINIMA || valor > NOTA_MAXIMA) {
        setMensaje(`Las notas deben estar entre ${NOTA_MINIMA} y ${NOTA_MAXIMA}.`)
        return
      }
    }
    guardar.mutate()
  }

  return (
    <div>
      {mensaje && (
        <p role="status" className="mb-3 text-xs text-gray-700">
          {mensaje}
        </p>
      )}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        {embedded ? <div className="shrink-0">{selectorPeriodo}</div> : null}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setConfigAbierta(true)}>
            Configuración de evaluación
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

      <QueryState queries={[registro, ajustes]}>
        {ajustes.data && competenciasSeleccionadas.length === 0 ? (
          <div className="grid gap-3">
            <div className="grid gap-1">
              <h2 className="text-sm font-semibold text-gray-900">
                Elige las competencias de este bimestre
              </h2>
              <p className="max-w-prose text-xs text-gray-700">
                Aún no has configurado las competencias de este bimestre. Selecciona las que
                evaluarás; podrás agregarlas o quitarlas después sin perder las calificaciones
                registradas.
              </p>
            </div>
            <SelectorCompetencias
              grupoId={grupo.grupo_id}
              periodoId={periodoId}
              programaciones={programaciones}
            />
          </div>
        ) : arbol.length === 0 ? (
          <EmptyState
            title="Sin criterios configurados"
            description="Agrega capacidades, desempeños o instrumentos en Configuración de evaluación para este bimestre."
          />
        ) : (
          <div className="w-full overflow-x-auto rounded-md border border-gray-200 bg-white">
            <table className="w-full border-collapse text-left text-[11px] leading-tight">
              <CabeceraJerarquica
                nodos={arbol}
                profundidad={profundidad}
                esTransversal={(competenciaId) =>
                  Boolean(esTransversalCompetencia.get(competenciaId ?? -1) ?? false)
                }
              />
              <tbody className="divide-y divide-gray-200">
                {estudiantes.map((estudiante, indice) => {
                  const promedioFinal = promedioFinalBimestre(arbol, (elementoId) =>
                    notaCelda(elementoId, estudiante.estudiante_id),
                  )
                  return (
                    <tr key={estudiante.estudiante_id} className="hover:bg-gray-50">
                      <td className="w-6 px-0.5 py-0.5 text-center tabular-nums text-gray-700">
                        {indice + 1}
                      </td>
                      <td className="whitespace-nowrap px-1.5 py-0.5 font-medium text-gray-900">
                        {estudiante.nombre_completo}
                      </td>
                      {columnas.map((columna) => {
                        const promedioColumna =
                          columna.hijos.length > 0
                            ? notaCalculadaNodo(columna, (elementoId) =>
                                notaCelda(elementoId, estudiante.estudiante_id),
                              )
                            : null
                        return (
                          <td
                            key={columna.clave}
                            className="border-l border-gray-200 px-0.5 py-0.5 text-center align-middle"
                          >
                            {columna.hijos.length > 0 ? (
                              <span
                                className={`mx-auto block w-8 text-right text-[11px] font-medium tabular-nums ${claseColorNota(promedioColumna)}`}
                              >
                                {formatearPromedio(promedioColumna)}
                              </span>
                            ) : columna.elementoId !== null ? (
                              <CeldaNota
                                elementoId={columna.elementoId}
                                estudianteId={estudiante.estudiante_id}
                                estudiante={estudiante.nombre_completo}
                                nombre={etiquetaNodo(columna)}
                                textoCelda={textoCelda}
                                esSucia={esSucia}
                                cambiarCelda={cambiarCelda}
                              />
                            ) : (
                              <span className="block text-center text-gray-400">—</span>
                            )}
                          </td>
                        )
                      })}
                      <td className="border-l border-gray-200 bg-gray-50 px-1 py-0.5 text-center align-middle">
                        <span
                          className={`mx-auto block w-8 text-right text-[11px] font-semibold tabular-nums ${claseColorNota(promedioFinal)}`}
                        >
                          {formatearPromedio(promedioFinal)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </QueryState>

      {configAbierta && (
        <ConfiguracionEvaluacionModal
          grupoId={grupo.grupo_id}
          periodoId={periodoId}
          onClose={() => {
            setConfigAbierta(false)
            void queryClient.invalidateQueries({ queryKey: ['docente', 'evaluacion-registro'] })
          }}
        />
      )}
    </div>
  )
}

function formatearPromedio(valor: number | null): string {
  if (valor === null) return '—'
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(2).replace(/0$/, '')
}

function CabeceraJerarquica({
  nodos,
  profundidad,
  esTransversal,
}: {
  nodos: NodoNota[]
  profundidad: number
  esTransversal: (competenciaId: number | null) => boolean
}) {
  const filas: Array<
    Array<{
      clave: string
      etiqueta: string
      colSpan: number
      rowSpan: number
      grupo: boolean
      transversal: boolean
    }>
  > = Array.from({ length: profundidad + 1 }, () => [])

  function agregarNodo(nodo: NodoNota, nivel: number) {
    const transversal = esTransversal(nodo.competenciaId)

    if (nodo.hijos.length === 0) {
      filas[nivel].push({
        clave: nodo.clave,
        etiqueta: etiquetaNodo(nodo),
        colSpan: 1,
        rowSpan: profundidad - nivel + 1,
        grupo: false,
        transversal,
      })
      return
    }

    filas[nivel].push({
      clave: nodo.clave,
      etiqueta: etiquetaNodo(nodo),
      colSpan: contarColumnas(nodo),
      rowSpan: 1,
      grupo: true,
      transversal,
    })

    const mostrarPromedio = nodo.hijos.length > 1
    const celdaPromedio = {
      clave: `${nodo.clave}-promedio`,
      etiqueta: 'Pro',
      colSpan: 1,
      rowSpan: profundidad - nivel,
      grupo: false,
      transversal,
    }

    for (const hijo of nodo.hijos) agregarNodo(hijo, nivel + 1)

    if (mostrarPromedio) {
      filas[nivel + 1].push(celdaPromedio)
    }
  }

  for (const nodo of nodos) agregarNodo(nodo, 0)

  const grupos = [
    {
      clave: 'curriculares',
      etiqueta: 'Competencias curriculares',
      nodos: nodos.filter((nodo) => !esTransversal(nodo.competenciaId)),
      tono: 'bg-gray-50',
    },
    {
      clave: 'transversales',
      etiqueta: 'Competencias transversales',
      nodos: nodos.filter((nodo) => esTransversal(nodo.competenciaId)),
      tono: 'bg-gray-100',
    },
  ].filter((grupo) => grupo.nodos.length > 0)

  const totalFilas = profundidad + 2

  return (
    <thead>
      <tr>
        <th
          scope="col"
          rowSpan={totalFilas}
          className="w-6 border-b border-gray-200 px-0.5 py-0.5 text-center align-middle text-[11px] font-semibold text-gray-700"
        >
          N°
        </th>
        <th
          scope="col"
          rowSpan={totalFilas}
          className="whitespace-nowrap border-b border-gray-200 px-1.5 py-0.5 text-left align-middle text-[11px] font-semibold text-gray-700"
        >
          Nombre completo
        </th>
        {grupos.map((grupo) => (
          <th
            key={grupo.clave}
            scope="colgroup"
            colSpan={grupo.nodos.reduce((total, nodo) => total + contarColumnas(nodo), 0)}
            className={`border-b border-l border-gray-200 px-1 py-0.5 text-center align-middle text-[11px] font-semibold text-gray-700 ${grupo.tono}`}
          >
            {grupo.etiqueta}
          </th>
        ))}
        <th
          scope="col"
          rowSpan={totalFilas}
          className="border-b border-l border-gray-200 bg-gray-50 px-1 py-0.5 text-center align-middle text-[11px] font-semibold text-gray-700"
        >
          Pro final
        </th>
      </tr>
      {filas.map((celdas, indiceFila) => (
        <tr key={indiceFila} className="bg-gray-50">
          {celdas.map(({ clave, etiqueta, colSpan, rowSpan, grupo, transversal }) => (
            <th
              key={clave}
              scope={grupo ? 'colgroup' : 'col'}
              colSpan={colSpan}
              rowSpan={rowSpan}
              className={`max-w-28 border-b border-l border-gray-200 px-1 py-0.5 text-center align-middle text-[11px] leading-tight font-semibold break-words text-gray-700 ${
                transversal ? 'bg-gray-100' : 'bg-gray-50'
              }`}
            >
              {etiqueta}
            </th>
          ))}
        </tr>
      ))}
    </thead>
  )
}

function CeldaNota({
  elementoId,
  estudianteId,
  estudiante,
  nombre,
  textoCelda,
  esSucia,
  cambiarCelda,
}: {
  elementoId: number
  estudianteId: number
  estudiante: string
  nombre: string
  textoCelda: (elementoId: number, estudianteId: number) => string
  esSucia: (elementoId: number, estudianteId: number) => boolean
  cambiarCelda: (elementoId: number, estudianteId: number, valor: string) => void
}) {
  const sucia = esSucia(elementoId, estudianteId)
  const texto = textoCelda(elementoId, estudianteId)
  const valor = parseNota(texto)
  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={`Nota de ${estudiante} en ${nombre}`}
      title={`Ingresa una nota entre ${NOTA_MINIMA} y ${NOTA_MAXIMA}`}
      value={texto}
      onChange={(evento) => {
        const saneado = sanearEntradaNota(evento.target.value)
        if (saneado !== null) cambiarCelda(elementoId, estudianteId, saneado)
      }}
      className={`h-5 w-7 appearance-none rounded-sm border bg-white px-0.5 text-right text-[11px] tabular-nums focus:outline-1 focus:outline-gray-500 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${claseColorNota(valor)} ${
        sucia ? 'border-gray-900 bg-gray-100' : 'border-gray-400'
      }`}
    />
  )
}
