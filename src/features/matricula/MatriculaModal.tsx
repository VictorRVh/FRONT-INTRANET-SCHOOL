import { useId, useMemo, useState } from 'react'
import { CaretDown } from '@phosphor-icons/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { FormError } from '@/features/shared/FormError'
import { fechaHoy, fetchAll } from '@/features/shared/api'
import { formatDate, formatMoney } from '@/lib/format'
import {
  consultarEstudianteMatricula,
  registrarEstudianteMatricula,
  registrarMatricula,
  retirarMatricula,
  trasladarMatricula,
} from './api'
import type {
  ConsultaMatricula,
  HistorialAcademico,
  MatriculaRegistrada,
  MatriculaResumen,
  NotaPreviaMatricula,
  PeriodoMatricula,
} from './api'
import { HistorialMatriculaTabla } from './HistorialMatriculaTabla'

type OperacionMatricula = 'cambio-aula' | 'retiro' | 'mitad-periodo' | 'historial'

interface AulaTraslado {
  id: number
  nombre: string
  grado_id?: number
  seccion_id?: number
  anio_lectivo_id?: number
  activo?: boolean
  grado?: {
    id?: number
    nombre?: string
    nivel_id?: number
    nivel?: { id?: number; nombre?: string } | null
  } | null
  seccion?: { id?: number; nombre?: string } | null
}

interface EstudianteForm {
  dni: string
  codigo_estudiante: string
  nombres: string
  apellidos: string
  fecha_nacimiento: string
  sexo: string
  telefono: string
  email: string
}

const ESTADOS_NO_VIGENTES = new Set([
  'anulada',
  'anulado',
  'rechazada',
  'rechazado',
  'retirada',
  'retirado',
  'trasladada',
  'trasladado',
  'inactiva',
  'inactivo',
  'egresada',
  'egresado',
  'reprobada',
  'reprobado',
])

function esMatriculaVigente(estado?: string | null): boolean {
  return !estado || !ESTADOS_NO_VIGENTES.has(estado.toLowerCase())
}

const ESTUDIANTE_FORM_INICIAL: EstudianteForm = {
  dni: '',
  codigo_estudiante: '',
  nombres: '',
  apellidos: '',
  fecha_nacimiento: '',
  sexo: '',
  telefono: '',
  email: '',
}

interface MatriculaModalProps {
  dni: string
  puedeCrear: boolean
  puedeEditar: boolean
  onClose: () => void
}

function claveNota(periodoId: number, cursoId: number): string {
  return `${periodoId}:${cursoId}`
}

/**
 * Devuelve los bimestres anteriores al periodo de ingreso, en orden.
 * Depende solo del numero de bimestre seleccionado: en el primer bimestre
 * nunca hay calificaciones previas que registrar.
 */
function obtenerPeriodosPrevios(data: ConsultaMatricula): PeriodoMatricula[] {
  const periodoActual = data.periodo
  const numeroPeriodoActual = Number(periodoActual?.numero)
  if (!periodoActual || !Number.isFinite(numeroPeriodoActual) || numeroPeriodoActual <= 1) {
    return []
  }

  const candidatos = [...(data.periodos_previos ?? []), ...(data.periodos ?? [])]

  return Array.from(new Map(candidatos.map((periodo) => [periodo.id, periodo])).values())
    .filter(
      (periodo) =>
        Number(periodo.numero) < numeroPeriodoActual &&
        (periodo.anio_lectivo_id == null ||
          periodoActual.anio_lectivo_id == null ||
          periodo.anio_lectivo_id === periodoActual.anio_lectivo_id),
    )
    .sort((a, b) => Number(a.numero) - Number(b.numero))
}

function Dato({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-gray-600">{label}</dt>
      <dd className="truncate text-sm text-gray-900" title={value ?? undefined}>
        {value || '-'}
      </dd>
    </div>
  )
}

const ETIQUETAS_ESTADO_ACADEMICO: Record<string, string> = {
  aprobado: 'Aprobado',
  desaprobado: 'Desaprobado',
  pendiente_recuperacion: 'Pendiente de recuperación',
  pendiente: 'Pendiente',
  sin_datos: 'Sin datos',
  promueve: 'Promueve',
  repite: 'Repite el grado',
  culminado: 'Culminó el grado',
}

function etiquetaEstadoAcademico(estado: string | null | undefined): string {
  if (!estado) return '-'
  return ETIQUETAS_ESTADO_ACADEMICO[estado] ?? estado
}

function esEstadoAcademicoFavorable(estado: string | null | undefined): boolean {
  return estado === 'aprobado' || estado === 'promueve'
}

function formatearNota(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Sin promedio'
  return Number(value).toFixed(2)
}

function ResumenHistorialAcademico({ historial }: { historial: HistorialAcademico }) {
  const resultado = historial.resultado_anual
  const promocion = historial.promocion
  const gradoCursado = historial.grado?.nombre ?? 'Grado no determinado'
  const seccionCursada = historial.seccion?.nombre
    ? `Sección ${historial.seccion.nombre}`
    : null
  const gradoSugerido =
    promocion.grado_sugerido?.nombre ??
    (promocion.promueve ? 'Por definir' : 'No se sugiere grado')

  return (
    <section>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-gray-900">
          {historial.es_anio_anterior
            ? 'Resumen académico del año anterior'
            : 'Resumen académico del año lectivo'}
        </h3>
        <Badge tone={esEstadoAcademicoFavorable(resultado.estado) ? 'solid' : 'neutral'}>
          {etiquetaEstadoAcademico(resultado.estado)}
        </Badge>
      </div>

      <div className="grid gap-4 rounded-xl border border-line-soft p-4">
        <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
          <Dato
            label="Año lectivo analizado"
            value={historial.anio_lectivo?.nombre ?? 'No determinado'}
          />
          <Dato
            label="Grado y sección cursados"
            value={[gradoCursado, seccionCursada].filter(Boolean).join(' · ')}
          />
          <Dato
            label="Cursos"
            value={`${resultado.cursos_totales} en total · ${resultado.cursos_aprobados} aprobados · ${resultado.cursos_desaprobados} desaprobados · ${resultado.cursos_pendientes + resultado.cursos_sin_datos} pendientes`}
          />
          <Dato
            label="Promedio general anual"
            value={formatearNota(resultado.promedio_general)}
          />
          <Dato
            label="Reglas de evaluación"
            value={`Nota mínima ${historial.reglas.nota_minima_aprobatoria} · hasta ${historial.reglas.max_cursos_recuperacion} curso(s) para recuperación`}
          />
          <Dato label="Grado sugerido" value={gradoSugerido} />
        </dl>

        <div>
          <p className="text-xs text-gray-600">Situación académica</p>
          <p className="text-sm text-gray-800">
            {historial.situacion_academica || resultado.mensaje}
          </p>
        </div>

        {historial.periodos.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium text-gray-700">Promedios por período</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {historial.periodos.map((periodo) => (
                <div
                  key={periodo.periodo_id}
                  className="rounded-lg border border-line-soft px-3 py-2"
                >
                  <p className="text-xs font-medium text-gray-700">{periodo.nombre}</p>
                  <p className="text-sm text-gray-900">{formatearNota(periodo.promedio)}</p>
                  <p className="text-xs text-gray-600">
                    {periodo.cursos_evaluados} curso(s) evaluado(s) ·{' '}
                    {periodo.cursos_con_promedio} con promedio
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {historial.competencias_transversales.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium text-gray-700">Competencias transversales</p>
            <div className="grid gap-2">
              {historial.competencias_transversales.map((periodo) => (
                <div
                  key={periodo.periodo_id}
                  className="rounded-lg border border-line-soft p-3"
                >
                  <p className="text-xs font-medium text-gray-700">{periodo.nombre}</p>
                  <ul className="mt-2 grid gap-1">
                    {periodo.competencias.map((competencia) => (
                      <li
                        key={competencia.competencia_id}
                        className="text-xs text-gray-800"
                      >
                        <span className="font-medium">
                          {competencia.nombre ?? 'Competencia transversal'}
                        </span>
                        {competencia.nivel_logro ? ` · Nivel ${competencia.nivel_logro}` : ''}
                        {competencia.conclusion_descriptiva
                          ? ` · ${competencia.conclusion_descriptiva}`
                          : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

/**
 * Modal del flujo guiado de matricula: muestra solo nombre, DNI y estado
 * institucional al consultar; el historial academico y el formulario se
 * despliegan bajo demanda cuando corresponden.
 */
export function MatriculaModal({ dni, puedeCrear, puedeEditar, onClose }: MatriculaModalProps) {
  const queryClient = useQueryClient()
  const observacionId = useId()
  const historialId = useId()
  const [periodoId, setPeriodoId] = useState<number | undefined>(undefined)
  const [seccionId, setSeccionId] = useState('')
  const [observacion, setObservacion] = useState('')
  const [numeroVoucher, setNumeroVoucher] = useState('')
  const [fechaPago, setFechaPago] = useState(fechaHoy)
  const [fechaMatricula, setFechaMatricula] = useState(fechaHoy)
  const [fechaInicio, setFechaInicio] = useState(fechaHoy)
  const [notas, setNotas] = useState<Record<string, string>>({})
  const [localError, setLocalError] = useState('')
  const [registrada, setRegistrada] = useState<MatriculaRegistrada | null>(null)
  const [formularioAbierto, setFormularioAbierto] = useState(false)
  const [historialAbierto, setHistorialAbierto] = useState(false)
  const [actualizando, setActualizando] = useState(false)
  const [operacion, setOperacion] = useState<OperacionMatricula | null>(null)
  const [aulaDestinoId, setAulaDestinoId] = useState('')
  const [motivoOperacion, setMotivoOperacion] = useState('')
  const [documentoRetiro, setDocumentoRetiro] = useState('')
  const [fechaMovimiento, setFechaMovimiento] = useState(fechaHoy)
  const [operacionError, setOperacionError] = useState('')
  const [operacionMensaje, setOperacionMensaje] = useState('')
  const [formEstudianteAbierto, setFormEstudianteAbierto] = useState(false)
  const [estudianteForm, setEstudianteForm] = useState<EstudianteForm>(
    ESTUDIANTE_FORM_INICIAL,
  )
  const [estudianteLocalError, setEstudianteLocalError] = useState('')
  const [estudianteMensaje, setEstudianteMensaje] = useState('')

  const consultaQuery = useQuery({
    queryKey: ['matricula', 'consulta', dni, periodoId ?? 'auto'],
    queryFn: () => consultarEstudianteMatricula(dni, periodoId),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  })

  const consulta = consultaQuery.data
  const anioLectivoId =
    consulta?.anio_lectivo?.id ?? consulta?.periodo?.anio_lectivo_id ?? null
  const matriculaActual = useMemo<MatriculaResumen | null>(() => {
    if (!consulta) return null
    if (consulta.matricula_existente) return consulta.matricula_existente
    if (anioLectivoId == null) return consulta.matriculas[0] ?? null

    return (
      consulta.matriculas.find(
        (matricula) =>
          matricula.periodo?.anio_lectivo_id === anioLectivoId ||
          matricula.periodo?.anio_lectivo?.id === anioLectivoId,
      ) ?? null
    )
  }, [consulta, anioLectivoId])
  const matriculaActualVigente = matriculaActual
    ? esMatriculaVigente(matriculaActual.estado)
    : false
  const gradoActualId = matriculaActual?.aula?.grado_id ?? matriculaActual?.grado?.id ?? null
  const seccionActualId =
    matriculaActual?.aula?.seccion_id ?? matriculaActual?.seccion?.id ?? null
  const puedeReingresar = Boolean(
    consulta?.es_reingreso && consulta.puede_registrar && puedeCrear,
  )
  const cursos = useMemo(() => consulta?.cursos ?? [], [consulta])
  const periodosPrevios = useMemo(
    () => (consulta ? obtenerPeriodosPrevios(consulta) : []),
    [consulta],
  )
  const mostrarCalificacionesPrevias =
    !!consulta?.periodo && periodosPrevios.length > 0
  const formularioHabilitado = Boolean(consulta?.puede_registrar && puedeCrear)
  const formularioVisible = formularioHabilitado && formularioAbierto

  const filtrosAulaCambio: Array<{ field: string; value: string | number | boolean }> = []
  if (gradoActualId != null) {
    filtrosAulaCambio.push({ field: 'grado_id', value: gradoActualId })
  }
  if (anioLectivoId != null) {
    filtrosAulaCambio.push({ field: 'anio_lectivo_id', value: anioLectivoId })
  }

  const aulasQuery = useQuery({
    queryKey: ['aula', 'traslado', gradoActualId ?? 'all', anioLectivoId ?? 'all'],
    queryFn: () =>
      fetchAll<AulaTraslado>('aula', {
        sort: 'nombre',
        fields: filtrosAulaCambio,
      }),
    enabled: operacion === 'cambio-aula',
    staleTime: 60_000,
  })

  const aulaOpciones = useMemo(() => {
    const aulaActualId = matriculaActual?.aula?.id ?? null
    return (aulasQuery.data?.data ?? [])
      .filter((aula) => aula.id !== aulaActualId)
      .filter((aula) => aula.activo !== false)
      .filter(
        (aula) =>
          gradoActualId == null ||
          (aula.grado_id ?? aula.grado?.id ?? null) === gradoActualId,
      )
      .filter(
        (aula) =>
          seccionActualId == null ||
          aula.seccion_id == null ||
          aula.seccion_id !== seccionActualId,
      )
      .filter(
        (aula) =>
          anioLectivoId == null ||
          aula.anio_lectivo_id == null ||
          aula.anio_lectivo_id === anioLectivoId,
      )
      .map((aula) => ({
        value: String(aula.id),
        label: aula.grado?.nombre ? `${aula.nombre} - ${aula.grado.nombre}` : aula.nombre,
      }))
  }, [
    aulasQuery.data,
    matriculaActual?.aula?.id,
    gradoActualId,
    seccionActualId,
    anioLectivoId,
  ])

  const operacionesDisponibles = useMemo<
    Array<{ valor: OperacionMatricula; etiqueta: string }>
  >(() => {
    if (!matriculaActual) return []

    const opciones: Array<{ valor: OperacionMatricula; etiqueta: string }> = []

    if (matriculaActualVigente) {
      if (puedeEditar) {
        opciones.push({ valor: 'cambio-aula', etiqueta: 'Cambio de aula' })
        opciones.push({ valor: 'retiro', etiqueta: 'Retiro' })
      }
    } else if (puedeReingresar) {
      opciones.push({ valor: 'mitad-periodo', etiqueta: 'Ingreso a mitad de periodo' })
    }

    opciones.push({ valor: 'historial', etiqueta: 'Historial de movimientos' })

    return opciones
  }, [matriculaActual, matriculaActualVigente, puedeEditar, puedeReingresar])

  const estadoInstitucional = useMemo(() => {
    if (!consulta) return null

    const etiquetaTipo =
      consulta.tipo_proceso === 'antiguo'
        ? 'Estudiante antiguo'
        : consulta.tipo_proceso === 'nuevo'
          ? 'Estudiante nuevo'
          : 'Sin registro'
    const yaMatriculado = Boolean(
      consulta.matricula_existente || consulta.ya_matriculado_periodo,
    )
    const solicitud = consulta.postulacion
      ? 'Postulación registrada'
      : consulta.preinscripcion
        ? 'Preinscripción registrada'
        : null

    return {
      principal: yaMatriculado
        ? { etiqueta: 'Ya matriculado', tone: 'solid' as const }
        : {
            etiqueta: etiquetaTipo,
            tone:
              consulta.tipo_proceso === 'sin_registro'
                ? ('neutral' as const)
                : ('solid' as const),
          },
      secundaria:
        yaMatriculado && consulta.tipo_proceso !== 'sin_registro' ? etiquetaTipo : null,
      solicitud,
    }
  }, [consulta])

  const mutation = useMutation({
    mutationFn: registrarMatricula,
    onSuccess: (matricula) => {
      setRegistrada(matricula)
      setFormularioAbierto(false)
      setOperacion(null)
      setOperacionMensaje('')
      setOperacionError('')
      setLocalError('')
      void queryClient.invalidateQueries({
        queryKey: ['matricula'],
        predicate: (query) => query.queryKey[1] !== 'consulta',
      })
      void queryClient.invalidateQueries({
        queryKey: ['matricula', 'consulta'],
        refetchType: 'none',
      })
      void queryClient.invalidateQueries({ queryKey: ['historial-matricula'] })
      void queryClient.invalidateQueries({ queryKey: ['aula'] })
      void queryClient.invalidateQueries({ queryKey: ['grupo'] })
      void queryClient.invalidateQueries({ queryKey: ['estudiante'] })
      void queryClient.invalidateQueries({ queryKey: ['pago'] })
      void queryClient.invalidateQueries({ queryKey: ['obligacion-pago'] })
      void queryClient.invalidateQueries({ queryKey: ['comprobante-pago'] })
    },
  })

  const registrarEstudianteMutation = useMutation({
    mutationFn: registrarEstudianteMatricula,
    onSuccess: async () => {
      setFormEstudianteAbierto(false)
      setEstudianteLocalError('')
      setEstudianteMensaje('Datos del estudiante registrados correctamente.')
      setEstudianteForm(ESTUDIANTE_FORM_INICIAL)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['matricula', 'consulta', dni] }),
        queryClient.invalidateQueries({ queryKey: ['estudiante'] }),
      ])
    },
  })

  const trasladoMutation = useMutation({
    mutationFn: trasladarMatricula,
    onSuccess: async () => {
      setOperacionMensaje('Cambio de aula registrado correctamente.')
      setOperacionError('')
      setOperacion(null)
      setAulaDestinoId('')
      setMotivoOperacion('')
      await refrescarMatricula()
    },
  })

  const retiroMutation = useMutation({
    mutationFn: retirarMatricula,
    onSuccess: async () => {
      setOperacionMensaje('Retiro registrado correctamente.')
      setOperacionError('')
      setOperacion(null)
      setMotivoOperacion('')
      setDocumentoRetiro('')
      await refrescarMatricula()
    },
  })

  const trabajoPendiente =
    mutation.isPending ||
    registrarEstudianteMutation.isPending ||
    trasladoMutation.isPending ||
    retiroMutation.isPending

  const seccionesDisponibles = useMemo(
    () => (consulta?.secciones ?? []).filter((seccion) => seccion.disponible),
    [consulta],
  )
  const seccionesSinVacantes = useMemo(
    () => (consulta?.secciones ?? []).filter((seccion) => !seccion.disponible),
    [consulta],
  )
  const seccionSeleccionada = useMemo(
    () => seccionesDisponibles.find((seccion) => String(seccion.id) === seccionId) ?? null,
    [seccionesDisponibles, seccionId],
  )
  const pagoMatriculaPreview = consulta?.tesoreria?.pago_matricula ?? null
  const pensionPreview = consulta?.tesoreria?.pension_mensual ?? null
  const pagoRegistrado = registrada?.pagos?.[0] ?? null
  const comprobanteRegistrado = pagoRegistrado?.comprobantes_pago?.[0] ?? null
  const obligacionesGeneradas = registrada?.obligaciones_pago?.length ?? 0

  function construirNotasPrevias(data: ConsultaMatricula): {
    notasPrevias: NotaPreviaMatricula[]
    error: string | null
  } {
    const periodosARegistrar = obtenerPeriodosPrevios(data)
    if (periodosARegistrar.length === 0) {
      return { notasPrevias: [], error: null }
    }

    const notasPrevias: NotaPreviaMatricula[] = []

    for (const periodo of periodosARegistrar) {
      for (const curso of data.cursos ?? []) {
        const raw = (notas[claveNota(periodo.id, curso.id)] ?? '').trim()
        if (raw === '') continue

        const valor = Number(raw)
        if (!Number.isFinite(valor) || valor < 0 || valor > 20) {
          return {
            notasPrevias: [],
            error: `La calificación de ${curso.nombre} en ${periodo.nombre} debe estar entre 0 y 20.`,
          }
        }

        notasPrevias.push({
          periodo_id: periodo.id,
          curso_id: curso.id,
          calificacion: Math.round(valor * 100) / 100,
        })
      }
    }

    return { notasPrevias, error: null }
  }

  function confirmar() {
    setLocalError('')

    if (!consulta) return

    if (!puedeCrear) {
      setLocalError('No tienes permiso para registrar matrículas.')
      return
    }

    if (
      !consulta.puede_registrar ||
      !consulta.estudiante ||
      !consulta.periodo ||
      !consulta.grado
    ) {
      setLocalError(
        consulta.motivo_bloqueo ?? consulta.alerta ?? 'No es posible registrar la matrícula.',
      )
      return
    }

    if (!seccionId) {
      setLocalError('Selecciona la sección del estudiante.')
      return
    }

    if (!seccionSeleccionada) {
      setLocalError('La sección seleccionada no cuenta con vacantes disponibles.')
      return
    }

    if (!fechaMatricula) {
      setLocalError('Ingresa la fecha de matrícula.')
      return
    }

    if (!fechaInicio) {
      setLocalError('Ingresa la fecha de inicio o ingreso real del estudiante.')
      return
    }

    if (!numeroVoucher.trim()) {
      setLocalError('Ingresa el número de voucher del pago de matrícula.')
      return
    }

    if (!fechaPago) {
      setLocalError('Ingresa la fecha de pago de la matrícula.')
      return
    }

    if (!consulta.tesoreria?.pago_matricula || !consulta.tesoreria?.pension_mensual) {
      setLocalError(
        consulta.motivo_bloqueo ??
          'No hay tarifas de Tesorería configuradas para el grado seleccionado.',
      )
      return
    }

    const { notasPrevias, error: errorNotas } = construirNotasPrevias(consulta)
    if (errorNotas) {
      setLocalError(errorNotas)
      return
    }

    mutation.mutate({
      estudiante_id: consulta.estudiante.id,
      periodo_id: consulta.periodo.id,
      grado_id: consulta.grado.id,
      seccion_id: seccionSeleccionada.id,
      fecha_matricula: fechaMatricula,
      fecha_inicio: fechaInicio,
      observacion: observacion.trim() || undefined,
      numero_voucher: numeroVoucher.trim(),
      fecha_pago: fechaPago,
      notas_previas: notasPrevias.length > 0 ? notasPrevias : undefined,
    })
  }

  async function refrescarMatricula() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['matricula'],
        predicate: (query) => query.queryKey[1] !== 'consulta',
      }),
      queryClient.invalidateQueries({ queryKey: ['matricula', 'consulta', dni] }),
      queryClient.invalidateQueries({ queryKey: ['historial-matricula'] }),
      queryClient.invalidateQueries({ queryKey: ['aula'] }),
      queryClient.invalidateQueries({ queryKey: ['grupo'] }),
      queryClient.invalidateQueries({ queryKey: ['pago'] }),
      queryClient.invalidateQueries({ queryKey: ['obligacion-pago'] }),
      queryClient.invalidateQueries({ queryKey: ['comprobante-pago'] }),
    ])
  }

  function cancelarFormulario() {
    if (mutation.isPending) return
    setFormularioAbierto(false)
    setLocalError('')
    setOperacion(null)
    setOperacionMensaje('')
  }

  function seleccionarOperacion(valor: string) {
    setOperacion(valor ? (valor as OperacionMatricula) : null)
    setOperacionError('')
    setOperacionMensaje('')
    setAulaDestinoId('')
    setMotivoOperacion('')
    setDocumentoRetiro('')
    setFechaMovimiento(fechaHoy)
    trasladoMutation.reset()
    retiroMutation.reset()
  }

  function confirmarTraslado() {
    setOperacionError('')

    if (!matriculaActual) return

    if (!puedeEditar) {
      setOperacionError('No tienes permiso para editar matrículas.')
      return
    }

    if (!matriculaActualVigente) {
      setOperacionError('La matrícula ya no se encuentra vigente.')
      return
    }

    if (!aulaDestinoId) {
      setOperacionError('Selecciona el aula de destino.')
      return
    }

    if (!fechaMovimiento) {
      setOperacionError('Ingresa la fecha del movimiento.')
      return
    }

    trasladoMutation.mutate({
      id: matriculaActual.id,
      tipo: 'interno',
      aula_destino_id: Number(aulaDestinoId),
      ...(motivoOperacion.trim() ? { motivo: motivoOperacion.trim() } : {}),
      fecha: fechaMovimiento,
    })
  }

  function confirmarRetiro() {
    setOperacionError('')

    if (!matriculaActual) return

    if (!puedeEditar) {
      setOperacionError('No tienes permiso para editar matrículas.')
      return
    }

    if (!matriculaActualVigente) {
      setOperacionError('La matrícula ya no se encuentra vigente.')
      return
    }

    if (!motivoOperacion.trim()) {
      setOperacionError('Indica el motivo del retiro.')
      return
    }

    if (!documentoRetiro.trim()) {
      setOperacionError('Indica el documento de referencia del retiro.')
      return
    }

    if (!fechaMovimiento) {
      setOperacionError('Ingresa la fecha de fin del retiro.')
      return
    }

    retiroMutation.mutate({
      id: matriculaActual.id,
      motivo: motivoOperacion.trim(),
      documento_referencia: documentoRetiro.trim(),
      fecha: fechaMovimiento,
    })
  }

  function abrirRegistroEstudiante() {
    const preinscripcion = consulta?.preinscripcion
    const busqueda = dni.trim()
    const esDni = /^\d{6,12}$/.test(busqueda)

    setEstudianteForm({
      dni: preinscripcion?.dni?.trim() || (esDni ? busqueda : ''),
      codigo_estudiante: preinscripcion?.dni?.trim() ? '' : esDni ? '' : busqueda,
      nombres: preinscripcion?.nombres?.trim() ?? '',
      apellidos: preinscripcion?.apellidos?.trim() ?? '',
      fecha_nacimiento: preinscripcion?.fecha_nacimiento?.slice(0, 10) ?? '',
      sexo: preinscripcion?.sexo?.trim() ?? '',
      telefono: '',
      email: '',
    })
    setEstudianteLocalError('')
    setEstudianteMensaje('')
    registrarEstudianteMutation.reset()
    setFormEstudianteAbierto(true)
  }

  function actualizarEstudiante(campo: keyof EstudianteForm, valor: string) {
    setEstudianteForm((prev) => ({ ...prev, [campo]: valor }))
    setEstudianteLocalError('')
    setEstudianteMensaje('')
  }

  function guardarEstudiante() {
    setEstudianteLocalError('')
    setEstudianteMensaje('')

    const dniEstudiante = estudianteForm.dni.trim()
    const nombres = estudianteForm.nombres.trim()
    const apellidos = estudianteForm.apellidos.trim()

    if (!dniEstudiante) {
      setEstudianteLocalError('Ingresa el DNI del estudiante.')
      return
    }

    if (!nombres) {
      setEstudianteLocalError('Ingresa los nombres del estudiante.')
      return
    }

    if (!apellidos) {
      setEstudianteLocalError('Ingresa los apellidos del estudiante.')
      return
    }

    registrarEstudianteMutation.mutate({
      dni: dniEstudiante,
      codigo_estudiante: estudianteForm.codigo_estudiante.trim() || undefined,
      nombres,
      apellidos,
      fecha_nacimiento: estudianteForm.fecha_nacimiento || undefined,
      sexo: estudianteForm.sexo || undefined,
      telefono: estudianteForm.telefono.trim() || undefined,
      email: estudianteForm.email.trim() || undefined,
    })
  }

  async function verMatriculaActual() {
    setRegistrada(null)
    setFormularioAbierto(false)
    setOperacion(null)
    setOperacionMensaje('')
    setOperacionError('')
    setLocalError('')
    setActualizando(true)

    try {
      await consultaQuery.refetch()
    } finally {
      setActualizando(false)
    }
  }

  function cerrar() {
    if (trabajoPendiente) return
    onClose()
  }

  const columnasHistorial: DataTableColumn<MatriculaResumen>[] = [
    {
      key: 'codigo',
      label: 'Código',
      render: (row) => <span>{row.codigo_matricula ?? '-'}</span>,
    },
    {
      key: 'anio_lectivo',
      label: 'Año lectivo',
      render: (row) => <span>{row.periodo?.anio_lectivo?.nombre ?? '-'}</span>,
    },
    {
      key: 'periodo',
      label: 'Periodo',
      render: (row) => <span>{row.periodo?.nombre ?? '-'}</span>,
    },
    {
      key: 'grado',
      label: 'Grado',
      render: (row) => <span>{row.grado?.nombre ?? '-'}</span>,
    },
    {
      key: 'seccion',
      label: 'Sección',
      render: (row) => <span>{row.seccion?.nombre ?? '-'}</span>,
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (row) => (
        <Badge tone={row.estado === 'activa' ? 'solid' : 'neutral'}>{row.estado ?? '-'}</Badge>
      ),
    },
    {
      key: 'fecha',
      label: 'Fecha',
      render: (row) => (
        <span>{row.fecha_matricula ? formatDate(row.fecha_matricula) : '-'}</span>
      ),
    },
  ]

  const footer = registrada ? (
    <>
      <Button variant="secondary" onClick={cerrar} disabled={actualizando}>
        Cerrar
      </Button>
      <Button onClick={() => void verMatriculaActual()} loading={actualizando}>
        Consultar matrícula actual
      </Button>
    </>
  ) : consultaQuery.isError ? (
    <>
      <Button variant="secondary" onClick={cerrar}>
        Cerrar
      </Button>
      <Button onClick={() => void consultaQuery.refetch()}>Reintentar</Button>
    </>
  ) : formularioVisible ? (
    <>
      <Button
        variant="secondary"
        onClick={cancelarFormulario}
        disabled={mutation.isPending}
      >
        Cancelar
      </Button>
      <Button
        onClick={confirmar}
        loading={mutation.isPending}
        disabled={
          !consulta ||
          !puedeCrear ||
          !consulta.puede_registrar ||
          !seccionSeleccionada ||
          mutation.isPending
        }
      >
        Confirmar matrícula
      </Button>
    </>
  ) : formularioHabilitado ? (
    <>
      <Button variant="secondary" onClick={cerrar} disabled={trabajoPendiente}>
        Cancelar
      </Button>
      <Button
        onClick={() => {
          setLocalError('')
          setFormularioAbierto(true)
        }}
        disabled={trabajoPendiente}
      >
        Continuar con la matrícula
      </Button>
    </>
  ) : (
    <Button variant="secondary" onClick={cerrar} disabled={trabajoPendiente}>
      Cerrar
    </Button>
  )

  return (
    <Modal
      open
      title={registrada ? 'Matrícula registrada' : 'Consulta de matrícula'}
      onClose={cerrar}
      size="lg"
      footer={footer}
    >
      {consultaQuery.isLoading || actualizando ? (
        <div className="flex flex-col items-center justify-center gap-3 py-10 text-sm text-gray-600">
          <Spinner size="lg" />
          Consultando {dni}...
        </div>
      ) : consultaQuery.isError ? (
        <FormError error={consultaQuery.error} />
      ) : registrada && consulta ? (
        <div className="grid gap-4">
          <div className="rounded-xl border border-gray-900 bg-gray-900 px-4 py-3 text-sm text-white">
            Matrícula registrada correctamente
            {registrada.codigo_matricula ? ` · Código ${registrada.codigo_matricula}` : ''}
          </div>
          <dl className="grid gap-x-4 gap-y-3 rounded-xl border border-line-soft p-4 sm:grid-cols-2">
            <Dato
              label="Estudiante"
              value={consulta.estudiante ? consulta.estudiante.nombre_completo : null}
            />
            <Dato label="DNI" value={consulta.estudiante?.dni ?? dni} />
            <Dato label="Código de matrícula" value={registrada.codigo_matricula} />
            <Dato label="Estado" value={registrada.estado} />
            <Dato
              label="Grado"
              value={registrada.aula?.grado?.nombre ?? consulta.grado?.nombre}
            />
            <Dato
              label="Sección"
              value={registrada.aula?.seccion?.nombre ?? seccionSeleccionada?.nombre}
            />
            <Dato label="Aula" value={registrada.aula?.nombre} />
            <Dato label="Periodo" value={consulta.periodo?.nombre} />
          </dl>
          {pagoRegistrado && (
            <dl className="grid gap-x-4 gap-y-3 rounded-xl border border-line-soft p-4 sm:grid-cols-2">
              <Dato
                label="Concepto del pago"
                value={pagoRegistrado.concepto_pago?.nombre ?? 'Matrícula'}
              />
              <Dato
                label="Importe pagado"
                value={formatMoney(pagoRegistrado.monto_total)}
              />
              <Dato label="N° de voucher" value={pagoRegistrado.numero_operacion} />
              <Dato
                label="Fecha de pago"
                value={
                  pagoRegistrado.fecha_pago
                    ? formatDate(pagoRegistrado.fecha_pago.slice(0, 10))
                    : null
                }
              />
              {comprobanteRegistrado && (
                <Dato
                  label="Comprobante"
                  value={`${comprobanteRegistrado.tipo_documento ?? 'boleta'} ${
                    comprobanteRegistrado.serie ?? ''
                  }-${comprobanteRegistrado.correlativo ?? ''}`}
                />
              )}
              <Dato
                label="Mensualidades generadas"
                value={String(obligacionesGeneradas)}
              />
            </dl>
          )}
        </div>
      ) : consulta ? (
        <div className="grid gap-5">
          {mutation.error ? <FormError error={mutation.error} /> : null}
          {localError && (
            <p
              role="alert"
              className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-800"
            >
              {localError}
            </p>
          )}

          <section className="grid gap-4 rounded-xl border border-line-soft p-4">
            <div className="min-w-0">
              <p className="text-xs text-gray-600">
                DNI {consulta.estudiante?.dni ?? dni}
              </p>
              <h3 className="truncate text-base font-semibold text-gray-900">
                {consulta.estudiante?.nombre_completo ?? 'Persona sin registro'}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-600">Estado institucional</span>
              {estadoInstitucional && (
                <Badge tone={estadoInstitucional.principal.tone}>
                  {estadoInstitucional.principal.etiqueta}
                </Badge>
              )}
              {estadoInstitucional?.secundaria && (
                <Badge tone="neutral">{estadoInstitucional.secundaria}</Badge>
              )}
              {estadoInstitucional?.solicitud && (
                <Badge tone="neutral">{estadoInstitucional.solicitud}</Badge>
              )}
            </div>
          </section>

          {estudianteMensaje && (
            <p
              role="status"
              className="rounded-xl border border-gray-900 bg-gray-900 px-4 py-3 text-sm text-white"
            >
              {estudianteMensaje}
            </p>
          )}

          {(consulta.motivo_bloqueo ?? consulta.alerta) && (
            <div
              role="alert"
              className="rounded-xl border border-gray-400 bg-gray-50 px-4 py-4 text-sm text-gray-900"
            >
              {consulta.motivo_bloqueo ?? consulta.alerta}
            </div>
          )}

          {!consulta.estudiante && puedeCrear && (
            <section>
              {!formEstudianteAbierto ? (
                <div className="flex flex-col gap-3 rounded-xl border border-line-soft p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-gray-700">
                    No se encontró una ficha de estudiante. Registra sus datos para continuar
                    con el flujo de matrícula.
                  </p>
                  <Button variant="secondary" onClick={abrirRegistroEstudiante}>
                    Registrar datos del estudiante
                  </Button>
                </div>
              ) : (
                <div className="grid gap-3 rounded-xl border border-line-soft p-4">
                  <h3 className="text-sm font-semibold text-gray-900">
                    Datos del estudiante
                  </h3>
                  <FormError error={registrarEstudianteMutation.error} />
                  {estudianteLocalError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-800"
                    >
                      {estudianteLocalError}
                    </p>
                  )}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="DNI"
                      value={estudianteForm.dni}
                      onChange={(event) => actualizarEstudiante('dni', event.target.value)}
                      maxLength={20}
                      placeholder="ej. 12345678"
                      required
                    />
                    <Input
                      label="Código de estudiante (opcional)"
                      value={estudianteForm.codigo_estudiante}
                      onChange={(event) =>
                        actualizarEstudiante('codigo_estudiante', event.target.value)
                      }
                      maxLength={50}
                      placeholder="ej. EST-2026-00001"
                    />
                    <Input
                      label="Nombres"
                      value={estudianteForm.nombres}
                      onChange={(event) => actualizarEstudiante('nombres', event.target.value)}
                      maxLength={255}
                      required
                    />
                    <Input
                      label="Apellidos"
                      value={estudianteForm.apellidos}
                      onChange={(event) => actualizarEstudiante('apellidos', event.target.value)}
                      maxLength={255}
                      required
                    />
                    <Input
                      label="Fecha de nacimiento (opcional)"
                      type="date"
                      value={estudianteForm.fecha_nacimiento}
                      onChange={(event) =>
                        actualizarEstudiante('fecha_nacimiento', event.target.value)
                      }
                    />
                    <Select
                      label="Sexo (opcional)"
                      options={[
                        { value: '', label: 'Selecciona' },
                        { value: 'M', label: 'Masculino' },
                        { value: 'F', label: 'Femenino' },
                      ]}
                      value={estudianteForm.sexo}
                      onChange={(event) => actualizarEstudiante('sexo', event.target.value)}
                    />
                    <Input
                      label="Teléfono (opcional)"
                      value={estudianteForm.telefono}
                      onChange={(event) => actualizarEstudiante('telefono', event.target.value)}
                      maxLength={20}
                    />
                    <Input
                      label="Email (opcional)"
                      type="email"
                      value={estudianteForm.email}
                      onChange={(event) => actualizarEstudiante('email', event.target.value)}
                      maxLength={255}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setFormEstudianteAbierto(false)
                        setEstudianteLocalError('')
                      }}
                      disabled={registrarEstudianteMutation.isPending}
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={guardarEstudiante}
                      loading={registrarEstudianteMutation.isPending}
                      disabled={registrarEstudianteMutation.isPending}
                    >
                      Guardar datos del estudiante
                    </Button>
                  </div>
                </div>
              )}
            </section>
          )}

          {matriculaActual && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-gray-900">
                Matrícula actual
              </h3>
              <dl className="grid gap-x-4 gap-y-4 rounded-xl border border-gray-300 bg-gray-50 p-4 sm:grid-cols-2">
                <Dato label="Código de matrícula" value={matriculaActual.codigo_matricula} />
                <Dato label="Estado" value={matriculaActual.estado} />
                <Dato label="Grado" value={matriculaActual.grado?.nombre ?? null} />
                <Dato label="Sección" value={matriculaActual.seccion?.nombre ?? null} />
                <Dato label="Aula" value={matriculaActual.aula?.nombre ?? null} />
                <Dato label="Periodo" value={matriculaActual.periodo?.nombre ?? null} />
                <Dato
                  label="Año lectivo"
                  value={matriculaActual.periodo?.anio_lectivo?.nombre ?? null}
                />
                <Dato
                  label="Fecha de matrícula"
                  value={
                    matriculaActual.fecha_matricula
                      ? formatDate(matriculaActual.fecha_matricula)
                      : null
                  }
                />
                <Dato
                  label="Fecha de inicio"
                  value={
                    matriculaActual.fecha_inicio
                      ? formatDate(matriculaActual.fecha_inicio)
                      : null
                  }
                />
                {matriculaActual.fecha_fin && (
                  <Dato
                    label="Fecha de fin"
                    value={formatDate(matriculaActual.fecha_fin)}
                  />
                )}
              </dl>
            </section>
          )}

          {matriculaActual &&
            operacionesDisponibles.length > 0 &&
            !formularioVisible && (
              <section>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Operaciones sobre la matrícula
                </h3>
                {operacionMensaje && (
                  <p
                    role="status"
                    className="mb-3 rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-800"
                  >
                    {operacionMensaje}
                  </p>
                )}
                <div className="grid gap-3 rounded-xl border border-line-soft p-4">
                  <Select
                    label="Operación"
                    options={[
                      { value: '', label: 'Selecciona una operación' },
                      ...operacionesDisponibles.map((item) => ({
                        value: item.valor,
                        label: item.etiqueta,
                      })),
                    ]}
                    value={operacion ?? ''}
                    onChange={(event) => seleccionarOperacion(event.target.value)}
                  />

                  {operacion === 'cambio-aula' && (
                    <div className="grid gap-3 border-t border-line-soft pt-3 sm:grid-cols-2">
                      {operacionError && (
                        <p
                          role="alert"
                          className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-800 sm:col-span-2"
                        >
                          {operacionError}
                        </p>
                      )}
                      <div className="sm:col-span-2">
                        <FormError error={trasladoMutation.error} />
                      </div>
                      <Select
                        label="Aula de destino"
                        options={[
                          {
                            value: '',
                            label: aulasQuery.isLoading
                              ? 'Cargando aulas...'
                              : 'Selecciona el aula de destino',
                          },
                          ...aulaOpciones,
                        ]}
                        value={aulaDestinoId}
                        disabled={aulasQuery.isLoading || aulaOpciones.length === 0}
                        onChange={(event) => {
                          setAulaDestinoId(event.target.value)
                          setOperacionError('')
                        }}
                      />
                      <p className="text-xs text-gray-600 sm:col-span-2">
                        Solo se muestran las aulas del mismo grado de la matrícula actual.
                      </p>
                      <Input
                        label="Fecha del movimiento"
                        type="date"
                        value={fechaMovimiento}
                        onChange={(event) => {
                          setFechaMovimiento(event.target.value)
                          setOperacionError('')
                        }}
                        required
                      />
                      <div className="sm:col-span-2">
                        <Input
                          label="Motivo (opcional)"
                          value={motivoOperacion}
                          onChange={(event) => {
                            setMotivoOperacion(event.target.value)
                            setOperacionError('')
                          }}
                          maxLength={300}
                          placeholder="ej. Cambio de sección"
                        />
                      </div>
                      <div className="flex justify-end sm:col-span-2">
                        <Button
                          onClick={confirmarTraslado}
                          loading={trasladoMutation.isPending}
                          disabled={
                            trasladoMutation.isPending ||
                            !puedeEditar ||
                            !matriculaActualVigente
                          }
                        >
                          Registrar cambio de aula
                        </Button>
                      </div>
                    </div>
                  )}

                  {operacion === 'retiro' && (
                    <div className="grid gap-3 border-t border-line-soft pt-3 sm:grid-cols-2">
                      {operacionError && (
                        <p
                          role="alert"
                          className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-800 sm:col-span-2"
                        >
                          {operacionError}
                        </p>
                      )}
                      <div className="sm:col-span-2">
                        <FormError error={retiroMutation.error} />
                      </div>
                      <div className="sm:col-span-2">
                        <Input
                          label="Motivo del retiro"
                          value={motivoOperacion}
                          onChange={(event) => {
                            setMotivoOperacion(event.target.value)
                            setOperacionError('')
                          }}
                          maxLength={300}
                          placeholder="ej. Traslado de domicilio"
                          required
                        />
                      </div>
                      <Input
                        label="Documento de referencia"
                        value={documentoRetiro}
                        onChange={(event) => {
                          setDocumentoRetiro(event.target.value)
                          setOperacionError('')
                        }}
                        maxLength={150}
                        placeholder="ej. SOL-2026-001"
                        required
                      />
                      <Input
                        label="Fecha de fin"
                        type="date"
                        value={fechaMovimiento}
                        onChange={(event) => {
                          setFechaMovimiento(event.target.value)
                          setOperacionError('')
                        }}
                        required
                      />
                      <p className="text-xs text-gray-600 sm:col-span-2">
                        La matrícula quedará con estado retirada y el movimiento se registrará
                        en el historial.
                      </p>
                      <div className="flex justify-end sm:col-span-2">
                        <Button
                          onClick={confirmarRetiro}
                          loading={retiroMutation.isPending}
                          disabled={
                            retiroMutation.isPending ||
                            !puedeEditar ||
                            !matriculaActualVigente
                          }
                        >
                          Registrar retiro
                        </Button>
                      </div>
                    </div>
                  )}

                  {operacion === 'mitad-periodo' && (
                    <div className="grid gap-3 border-t border-line-soft pt-3">
                      {operacionError && (
                        <p
                          role="alert"
                          className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-800"
                        >
                          {operacionError}
                        </p>
                      )}
                      <p className="text-xs text-gray-600">
                        Se verificará la disponibilidad del aula y se registrará una nueva
                        matrícula con la fecha real de ingreso en estado ACTIVA.
                      </p>
                      <div className="flex justify-end">
                        <Button
                          onClick={() => {
                            setOperacionError('')
                            setLocalError('')
                            setFormularioAbierto(true)
                          }}
                          disabled={!puedeReingresar}
                        >
                          Registrar ingreso a mitad de periodo
                        </Button>
                      </div>
                    </div>
                  )}

                  {operacion === 'historial' && (
                    <div className="border-t border-line-soft pt-3">
                      <p className="mb-2 text-xs text-gray-600">
                        Movimientos de la matrícula{' '}
                        {matriculaActual.codigo_matricula ?? ''}
                      </p>
                      <HistorialMatriculaTabla
                        movimientos={matriculaActual.historial_movimientos ?? []}
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

          {(consulta.historial_academico || consulta.matriculas.length > 0) && (
            <section className="rounded-xl border border-line-soft">
              <button
                type="button"
                onClick={() => setHistorialAbierto((abierto) => !abierto)}
                aria-expanded={historialAbierto}
                aria-controls={historialId}
                className="flex w-full items-center justify-between gap-4 rounded-xl px-4 py-2 text-left transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500"
              >
                <span className="text-sm font-semibold text-gray-900">
                  Historial académico reciente
                </span>
                <CaretDown
                  size={16}
                  className={`shrink-0 text-gray-600 transition-transform duration-200 ease-out ${
                    historialAbierto ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {historialAbierto && (
                <div id={historialId} className="grid gap-6 border-t border-line-soft p-4">
                  {consulta.matriculas.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-sm font-semibold text-gray-900">
                        Matrículas registradas
                      </h3>
                      <div className="max-h-60 overflow-y-auto">
                        <DataTable
                          columns={columnasHistorial}
                          rows={consulta.matriculas}
                          rowKey={(row) => row.id}
                          minWidthClassName="min-w-[720px]"
                        />
                      </div>
                    </div>
                  )}

                  {consulta.historial_academico && (
                    <ResumenHistorialAcademico historial={consulta.historial_academico} />
                  )}
                </div>
              )}
            </section>
          )}

          {formularioVisible && consulta.periodo && consulta.grado && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-gray-900">
                {consulta.es_reingreso
                  ? 'Ingreso a mitad de periodo'
                  : 'Datos de la matrícula'}
              </h3>
              <div className="grid gap-3 rounded-xl border border-line-soft p-4 sm:grid-cols-2">
                <Select
                  label="Año lectivo"
                  options={[
                    {
                      value: String(
                        consulta.anio_lectivo?.id ?? consulta.periodo.anio_lectivo_id,
                      ),
                      label:
                        consulta.anio_lectivo?.nombre ??
                        consulta.periodo.anio_lectivo?.nombre ??
                        '-',
                    },
                  ]}
                  value={String(consulta.anio_lectivo?.id ?? consulta.periodo.anio_lectivo_id)}
                  disabled
                  onChange={() => undefined}
                />
                <Select
                  label="Periodo de ingreso"
                  options={(consulta.periodos.length > 0
                    ? consulta.periodos
                    : [consulta.periodo]
                  ).map((periodo) => ({
                    value: String(periodo.id),
                    label: periodo.nombre,
                  }))}
                  value={String(consulta.periodo.id)}
                  disabled={consulta.periodos.length <= 1}
                  onChange={(event) => {
                    const valor = Number(event.target.value)
                    setPeriodoId(Number.isFinite(valor) && valor > 0 ? valor : undefined)
                    setSeccionId('')
                    setNotas({})
                    setLocalError('')
                  }}
                />
                <Select
                  label="Grado"
                  options={(consulta.grados.length > 0 ? consulta.grados : [consulta.grado]).map(
                    (grado) => ({
                      value: String(grado.id),
                      label: grado.nivel?.nombre
                        ? `${grado.nombre} · ${grado.nivel.nombre}`
                        : grado.nombre,
                    }),
                  )}
                  value={String(consulta.grado.id)}
                  disabled
                  onChange={() => undefined}
                />
                <Select
                  label="Aula / sección"
                  options={[
                    {
                      value: '',
                      label:
                        seccionesDisponibles.length > 0
                          ? 'Selecciona el aula'
                          : 'Sin secciones con vacantes',
                    },
                    ...seccionesDisponibles.map((seccion) => ({
                      value: String(seccion.id),
                      label: `${seccion.nombre} · ${seccion.aula_nombre} · ${
                        seccion.disponibles !== null
                          ? `${seccion.disponibles} vacantes`
                          : 'sin límite configurado'
                      }`,
                    })),
                  ]}
                  value={seccionId}
                  disabled={!consulta.puede_registrar || seccionesDisponibles.length === 0}
                  onChange={(event) => {
                    setSeccionId(event.target.value)
                    setLocalError('')
                  }}
                />
                <Input
                  label="Fecha de matrícula"
                  type="date"
                  value={fechaMatricula}
                  onChange={(event) => {
                    setFechaMatricula(event.target.value)
                    setLocalError('')
                  }}
                  required
                />
                <Input
                  label="Fecha de inicio"
                  type="date"
                  value={fechaInicio}
                  onChange={(event) => {
                    setFechaInicio(event.target.value)
                    setLocalError('')
                  }}
                  required
                />
                <Select
                  label="Estado"
                  options={[{ value: 'activa', label: 'ACTIVA' }]}
                  value="activa"
                  disabled
                  onChange={() => undefined}
                />

                {seccionSeleccionada && (
                  <p className="text-xs text-gray-600 sm:col-span-2">
                    {seccionSeleccionada.aula_id
                      ? `Aula ${seccionSeleccionada.aula_nombre}`
                      : `Se creará automáticamente el aula ${seccionSeleccionada.aula_nombre} con sus grupos de curso`}
                    {seccionSeleccionada.turno ? ` · Turno ${seccionSeleccionada.turno}` : ''}
                    {seccionSeleccionada.matriculados > 0
                      ? ` · ${seccionSeleccionada.matriculados} matriculados`
                      : ''}
                  </p>
                )}

                {seccionesSinVacantes.length > 0 && (
                  <p className="text-xs text-gray-600 sm:col-span-2">
                    Secciones sin vacantes: {seccionesSinVacantes.map((s) => s.nombre).join(', ')}.
                  </p>
                )}

                <div className="flex flex-col gap-2 sm:col-span-2">
                  <label htmlFor={observacionId} className="text-xs font-medium text-gray-700">
                    Observación (opcional)
                  </label>
                  <textarea
                    id={observacionId}
                    value={observacion}
                    onChange={(event) => setObservacion(event.target.value)}
                    maxLength={500}
                    rows={2}
                    placeholder="Notas adicionales de la matrícula"
                    className="w-full rounded-lg border border-gray-500 bg-white px-4 py-2 text-sm text-gray-900 placeholder:text-gray-600 focus:outline-2 focus:outline-offset-1 focus:outline-gray-500"
                  />
                </div>
              </div>
            </section>
          )}

          {formularioVisible && mostrarCalificacionesPrevias && consulta.periodo && (
            <section>
              <h3 className="mb-1 text-sm font-semibold text-gray-900">
                Calificaciones previas (opcional)
              </h3>
              <p className="mb-3 text-xs text-gray-600">
                Ingreso en {consulta.periodo.nombre}: registra las calificaciones de{' '}
                {periodosPrevios.map((periodo) => periodo.nombre).join(', ')} por curso. Puedes
                dejar las casillas vacías y continuar con la matrícula.
              </p>

              {cursos.length === 0 ? (
                <p className="rounded-xl border border-line-soft p-4 text-sm text-gray-600">
                  No hay cursos activos configurados para {consulta.grado?.nombre ?? 'el grado'}.
                </p>
              ) : (
                <div className="grid gap-3">
                  {cursos.map((curso) => (
                    <div key={curso.id} className="rounded-xl border border-line-soft p-4">
                      <p className="mb-3 text-sm font-semibold text-gray-900">{curso.nombre}</p>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {periodosPrevios.map((periodo) => {
                          const clave = claveNota(periodo.id, curso.id)
                          return (
                            <Input
                              key={clave}
                              label={periodo.nombre}
                              type="number"
                              min={0}
                              max={20}
                              step={0.1}
                              inputMode="decimal"
                              placeholder="0 - 20"
                              value={notas[clave] ?? ''}
                              onChange={(event) => {
                                const valor = event.target.value
                                setNotas((prev) => ({ ...prev, [clave]: valor }))
                                setLocalError('')
                              }}
                            />
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {formularioVisible && (pagoMatriculaPreview || pensionPreview) && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-gray-900">Tesorería</h3>
              <div className="grid gap-3 rounded-xl border border-line-soft p-4">
                {pagoMatriculaPreview && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <p className="text-xs font-medium text-gray-700">Pago de matrícula</p>
                      <p className="text-xs text-gray-600">
                        El concepto y el importe se obtienen automáticamente de la tarifa
                        configurada en Tesorería.
                      </p>
                    </div>
                    <Dato label="Concepto" value={pagoMatriculaPreview.concepto} />
                    <Dato
                      label="Importe"
                      value={formatMoney(
                        pagoMatriculaPreview.monto,
                        pagoMatriculaPreview.moneda,
                      )}
                    />
                    <Input
                      label="N° de voucher"
                      value={numeroVoucher}
                      onChange={(event) => {
                        setNumeroVoucher(event.target.value)
                        setLocalError('')
                      }}
                      maxLength={100}
                      placeholder="N° de operación del voucher"
                      required
                    />
                    <Input
                      label="Fecha de pago"
                      type="date"
                      value={fechaPago}
                      onChange={(event) => {
                        setFechaPago(event.target.value)
                        setLocalError('')
                      }}
                      required
                    />
                  </div>
                )}

                {pensionPreview && (
                  <div className="border-t border-line-soft pt-3">
                    <p className="text-xs font-medium text-gray-700">Mensualidades</p>
                    <dl className="mt-2 grid gap-x-4 gap-y-3 sm:grid-cols-3">
                      <Dato label="Concepto" value={pensionPreview.concepto} />
                      <Dato
                        label="Monto mensual"
                        value={formatMoney(pensionPreview.monto, pensionPreview.moneda)}
                      />
                      <Dato
                        label="Obligaciones"
                        value={`De ${pensionPreview.desde} a ${pensionPreview.hasta} (${
                          pensionPreview.total_obligaciones
                        } ${pensionPreview.total_obligaciones === 1 ? 'mes' : 'meses'})`}
                      />
                    </dl>
                    <p className="mt-2 text-xs text-gray-600">
                      Se generan automáticamente al confirmar la matrícula; no se generan meses
                      anteriores al ingreso.
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      ) : null}
    </Modal>
  )
}
