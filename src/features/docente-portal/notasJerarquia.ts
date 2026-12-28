import type {
  AjusteProgramacionCompetencia,
  EvidenciaEvaluacion,
  NivelCalificacionElemento,
} from '@/features/shared/api'
import { generarAbreviaturaCriterio } from './abreviaturaCriterio'

export interface NodoNota {
  clave: string
  tipo: NivelCalificacionElemento
  nombre: string
  abreviatura: string | null
  peso: number
  elementoId: number | null
  competenciaId: number | null
  capacidadId: number | null
  desempenoId: number | null
  instrumentoId: number | null
  hijos: NodoNota[]
}

/**
 * En la tabla de notas las competencias siempre muestran su nombre completo;
 * los criterios (capacidad, desempeño, instrumento) usan su abreviatura.
 */
export function etiquetaNodo(nodo: NodoNota): string {
  if (nodo.tipo === 'competencia') return nodo.nombre
  return nodo.abreviatura?.trim() || generarAbreviaturaCriterio(nodo.nombre)
}

interface NodoEnConstruccion extends Omit<NodoNota, 'nombre' | 'hijos'> {
  nombre: string | null
  hijos: Map<string, NodoEnConstruccion>
}

const ETIQUETA_TIPO: Record<NivelCalificacionElemento, string> = {
  competencia: 'Competencia',
  capacidad: 'Capacidad',
  desempeno: 'Desempeño',
  instrumento: 'Instrumento',
}

function crearNodo(clave: string, tipo: NivelCalificacionElemento): NodoEnConstruccion {
  return {
    clave,
    tipo,
    nombre: null,
    abreviatura: null,
    peso: 1,
    elementoId: null,
    competenciaId: null,
    capacidadId: null,
    desempenoId: null,
    instrumentoId: null,
    hijos: new Map(),
  }
}

function convertirNodo(nodo: NodoEnConstruccion): NodoNota {
  return {
    clave: nodo.clave,
    tipo: nodo.tipo,
    nombre: nodo.nombre?.trim() || ETIQUETA_TIPO[nodo.tipo],
    abreviatura: nodo.abreviatura,
    peso: nodo.peso,
    elementoId: nodo.elementoId,
    competenciaId: nodo.competenciaId,
    capacidadId: nodo.capacidadId,
    desempenoId: nodo.desempenoId,
    instrumentoId: nodo.instrumentoId,
    hijos: [...nodo.hijos.values()].map(convertirNodo),
  }
}

/**
 * Reconstruye el árbol de evaluación combinando la estructura configurada
 * (`evaluacion-ajustes`) con los elementos calificables del registro
 * (`evaluacion-registro`). Incluye niveles configurados que aún no tienen
 * elemento de evaluación para no ocultarlos en la tabla.
 */
export function construirArbolNotas(
  evidencias: EvidenciaEvaluacion[],
  programaciones: AjusteProgramacionCompetencia[],
): NodoNota[] {
  const nombresProgramacion = new Map(
    programaciones.map((programacion) => [
      programacion.programacion_competencia_id,
      programacion.nombre,
    ]),
  )
  const competenciaPorProgramacion = new Map(
    programaciones.map((programacion) => [
      programacion.programacion_competencia_id,
      programacion.competencia_id,
    ]),
  )
  const raices = new Map<string, NodoEnConstruccion>()

  for (const programacion of programaciones) {
    if (programacion.seleccionada === false || programacion.programacion_competencia_id <= 0) {
      continue
    }

    const claveProgramacion = `prog-${programacion.programacion_competencia_id}`
    const competencia = crearNodo(claveProgramacion, 'competencia')
    competencia.nombre = programacion.nombre
    competencia.competenciaId = programacion.competencia_id
    raices.set(claveProgramacion, competencia)

    for (const capacidad of programacion.capacidades) {
      const claveCapacidad = `${claveProgramacion}-cap-${capacidad.capacidad_id}`
      const nodoCapacidad = crearNodo(claveCapacidad, 'capacidad')
      nodoCapacidad.nombre = capacidad.nombre
      nodoCapacidad.abreviatura = capacidad.abreviatura ?? null
      nodoCapacidad.peso = capacidad.peso ?? 1
      nodoCapacidad.competenciaId = programacion.competencia_id
      nodoCapacidad.capacidadId = capacidad.capacidad_id
      competencia.hijos.set(claveCapacidad, nodoCapacidad)

      for (const desempeno of capacidad.desempenos) {
        const claveDesempeno = `${claveCapacidad}-desp-${desempeno.desempeno_id}`
        const nodoDesempeno = crearNodo(claveDesempeno, 'desempeno')
        nodoDesempeno.nombre = desempeno.nombre
        nodoDesempeno.abreviatura = desempeno.abreviatura ?? null
        nodoDesempeno.peso = desempeno.peso ?? 1
        nodoDesempeno.competenciaId = programacion.competencia_id
        nodoDesempeno.capacidadId = capacidad.capacidad_id
        nodoDesempeno.desempenoId = desempeno.desempeno_id
        nodoCapacidad.hijos.set(claveDesempeno, nodoDesempeno)

        for (const instrumento of desempeno.instrumentos) {
          const claveInstrumento = `${claveDesempeno}-inst-${instrumento.instrumento_id}`
          const nodoInstrumento = crearNodo(claveInstrumento, 'instrumento')
          nodoInstrumento.nombre = instrumento.nombre
          nodoInstrumento.abreviatura = instrumento.abreviatura ?? null
          nodoInstrumento.peso = instrumento.peso ?? 1
          nodoInstrumento.competenciaId = programacion.competencia_id
          nodoInstrumento.capacidadId = capacidad.capacidad_id
          nodoInstrumento.desempenoId = desempeno.desempeno_id
          nodoInstrumento.instrumentoId = instrumento.instrumento_id
          nodoDesempeno.hijos.set(claveInstrumento, nodoInstrumento)
        }
      }
    }
  }

  for (const evidencia of evidencias) {
    const programacionId = evidencia.programacion_competencia_id ?? 0
    const claveProgramacion = `prog-${programacionId}`

    let competencia = raices.get(claveProgramacion)
    if (!competencia) {
      competencia = crearNodo(claveProgramacion, 'competencia')
      competencia.nombre = nombresProgramacion.get(programacionId) ?? null
      competencia.competenciaId = competenciaPorProgramacion.get(programacionId) ?? null
      raices.set(claveProgramacion, competencia)
    }

    const capacidadId = evidencia.capacidad_id
    const desempenoId = evidencia.desempeno_id
    const instrumentoId = evidencia.instrumento_id

    if (capacidadId === null && desempenoId === null && instrumentoId === null) {
      competencia.elementoId = evidencia.elemento_evaluacion_id
      competencia.nombre ??= evidencia.nombre
      if (evidencia.abreviatura) competencia.abreviatura = evidencia.abreviatura
      competencia.peso = evidencia.peso ?? competencia.peso
      continue
    }

    const claveCapacidad = `${claveProgramacion}-cap-${capacidadId ?? 'sin'}`
    let capacidad = competencia.hijos.get(claveCapacidad)
    if (!capacidad) {
      capacidad = crearNodo(claveCapacidad, 'capacidad')
      capacidad.competenciaId = competencia.competenciaId
      capacidad.capacidadId = capacidadId
      competencia.hijos.set(claveCapacidad, capacidad)
    }
    if (evidencia.capacidad) capacidad.nombre = evidencia.capacidad

    if (desempenoId === null && instrumentoId === null) {
      capacidad.elementoId = evidencia.elemento_evaluacion_id
      capacidad.nombre ??= evidencia.nombre
      if (evidencia.abreviatura) capacidad.abreviatura = evidencia.abreviatura
      capacidad.peso = evidencia.peso ?? capacidad.peso
      continue
    }

    const claveDesempeno = `${claveCapacidad}-desp-${desempenoId ?? 'sin'}`
    let desempeno = capacidad.hijos.get(claveDesempeno)
    if (!desempeno) {
      desempeno = crearNodo(claveDesempeno, 'desempeno')
      desempeno.competenciaId = competencia.competenciaId
      desempeno.capacidadId = capacidadId
      desempeno.desempenoId = desempenoId
      capacidad.hijos.set(claveDesempeno, desempeno)
    }
    if (evidencia.desempeno) desempeno.nombre = evidencia.desempeno

    if (instrumentoId === null) {
      desempeno.elementoId = evidencia.elemento_evaluacion_id
      desempeno.nombre ??= evidencia.nombre
      if (evidencia.abreviatura) desempeno.abreviatura = evidencia.abreviatura
      desempeno.peso = evidencia.peso ?? desempeno.peso
      continue
    }

    const claveInstrumento = `${claveDesempeno}-inst-${instrumentoId}`
    let instrumento = desempeno.hijos.get(claveInstrumento)
    if (!instrumento) {
      instrumento = crearNodo(claveInstrumento, 'instrumento')
      instrumento.competenciaId = competencia.competenciaId
      instrumento.capacidadId = capacidadId
      instrumento.desempenoId = desempenoId
      instrumento.instrumentoId = instrumentoId
      desempeno.hijos.set(claveInstrumento, instrumento)
    }
    instrumento.elementoId = evidencia.elemento_evaluacion_id
    instrumento.nombre = evidencia.instrumento ?? evidencia.nombre ?? instrumento.nombre
    if (evidencia.abreviatura) instrumento.abreviatura = evidencia.abreviatura
    instrumento.peso = evidencia.peso ?? instrumento.peso
  }

  return [...raices.values()]
    .filter((nodo) => nodo.hijos.size > 0 || nodo.elementoId !== null)
    .map(convertirNodo)
}

/**
 * Columnas de la tabla en orden de izquierda a derecha: cada hoja aporta su
 * nota; un padre solo aporta columna de promedio si tiene más de un hijo.
 * El promedio de todo nodo padre va a la derecha de sus hijos.
 */
export function columnasNotas(nodos: NodoNota[]): NodoNota[] {
  return nodos.flatMap((nodo) => {
    if (nodo.hijos.length === 0) return [nodo]
    const hijas = columnasNotas(nodo.hijos)
    if (nodo.hijos.length === 1) return hijas
    return [...hijas, nodo]
  })
}

/** Profundidad máxima del árbol (la raíz está en el nivel 0). */
export function profundidadArbol(nodos: NodoNota[]): number {
  function profundidad(nodo: NodoNota, nivel: number): number {
    if (nodo.hijos.length === 0) return nivel
    return Math.max(...nodo.hijos.map((hijo) => profundidad(hijo, nivel + 1)))
  }

  if (nodos.length === 0) return 0
  return Math.max(...nodos.map((nodo) => profundidad(nodo, 0)))
}

export function contarColumnas(nodo: NodoNota): number {
  if (nodo.hijos.length === 0) return 1
  const propias = nodo.hijos.length > 1 ? 1 : 0
  return (
    propias + nodo.hijos.reduce((total, hijo) => total + contarColumnas(hijo), 0)
  )
}

function redondearNota(valor: number): number {
  return Math.round(valor * 100) / 100
}

/** Nota de un nodo: manual si es hoja; promedio de sus hijos directos si los tiene. */
export function notaCalculadaNodo(
  nodo: NodoNota,
  notaElemento: (elementoId: number) => number | null,
): number | null {
  if (nodo.hijos.length === 0) {
    return nodo.elementoId !== null ? notaElemento(nodo.elementoId) : null
  }

  const notas = nodo.hijos
    .map((hijo) => notaCalculadaNodo(hijo, notaElemento))
    .filter((nota): nota is number => nota !== null)

  if (notas.length === 0) return null
  return redondearNota(notas.reduce((total, nota) => total + nota, 0) / notas.length)
}

/**
 * Promedio final del bimestre: promedio de los promedios de las competencias
 * que tengan al menos una nota registrada.
 */
export function promedioFinalBimestre(
  nodos: NodoNota[],
  notaElemento: (elementoId: number) => number | null,
): number | null {
  const notas = nodos
    .map((nodo) => notaCalculadaNodo(nodo, notaElemento))
    .filter((nota): nota is number => nota !== null)

  if (notas.length === 0) return null
  return redondearNota(notas.reduce((total, nota) => total + nota, 0) / notas.length)
}

/** Nodos padre con elemento propio que dependen de alguna hoja modificada. */
export function padresAfectados(
  nodos: NodoNota[],
  elementosModificados: Set<number>,
): NodoNota[] {
  const padres: NodoNota[] = []

  function visitar(nodo: NodoNota): boolean {
    if (nodo.hijos.length === 0) {
      return nodo.elementoId !== null && elementosModificados.has(nodo.elementoId)
    }

    let afectado = false
    for (const hijo of nodo.hijos) {
      if (visitar(hijo)) afectado = true
    }

    if (afectado && nodo.elementoId !== null) padres.push(nodo)
    return afectado
  }

  for (const nodo of nodos) visitar(nodo)
  return padres
}

/**
 * Capacidades, desempeños e instrumentos configurados sin elemento de
 * evaluación propio. Se preparan con los endpoints de guardado existentes
 * (que crean el elemento implícito) para que puedan calificarse desde la tabla.
 */
export function nodosSinElementoParaPreparar(nodos: NodoNota[]): NodoNota[] {
  const pendientes: NodoNota[] = []

  function visitar(nodo: NodoNota) {
    if (nodo.elementoId === null) {
      if (
        nodo.tipo === 'capacidad' &&
        nodo.capacidadId !== null &&
        nodo.competenciaId !== null
      ) {
        pendientes.push(nodo)
      } else if (
        nodo.tipo === 'desempeno' &&
        nodo.desempenoId !== null &&
        nodo.capacidadId !== null
      ) {
        pendientes.push(nodo)
      } else if (
        nodo.tipo === 'instrumento' &&
        nodo.instrumentoId !== null &&
        nodo.desempenoId !== null
      ) {
        pendientes.push(nodo)
      }
    }
    for (const hijo of nodo.hijos) visitar(hijo)
  }

  for (const nodo of nodos) visitar(nodo)
  return pendientes
}
