import { useId, useMemo, useState } from 'react'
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
import { fechaHoy } from '@/features/shared/api'
import { formatDate, formatMoney } from '@/lib/format'
import { consultarEstudianteMatricula, registrarMatricula } from './api'
import type {
  ConsultaMatricula,
  MatriculaRegistrada,
  MatriculaResumen,
  NotaPreviaMatricula,
} from './api'

interface MatriculaModalProps {
  dni: string
  puedeCrear: boolean
  onClose: () => void
}

function claveNota(periodoId: number, cursoId: number): string {
  return `${periodoId}:${cursoId}`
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

/**
 * Modal del flujo guiado de matricula: muestra los datos personales y la
 * situacion institucional del estudiante, determina grado y permite elegir el
 * periodo de ingreso y la seccion.
 */
export function MatriculaModal({ dni, puedeCrear, onClose }: MatriculaModalProps) {
  const queryClient = useQueryClient()
  const observacionId = useId()
  const [periodoId, setPeriodoId] = useState<number | undefined>(undefined)
  const [seccionId, setSeccionId] = useState('')
  const [observacion, setObservacion] = useState('')
  const [numeroVoucher, setNumeroVoucher] = useState('')
  const [fechaPago, setFechaPago] = useState(fechaHoy)
  const [notas, setNotas] = useState<Record<string, string>>({})
  const [localError, setLocalError] = useState('')
  const [registrada, setRegistrada] = useState<MatriculaRegistrada | null>(null)

  const consultaQuery = useQuery({
    queryKey: ['matricula', 'consulta', dni, periodoId ?? 'auto'],
    queryFn: () => consultarEstudianteMatricula(dni, periodoId),
    staleTime: 0,
    retry: false,
  })

  const consulta = consultaQuery.data

  const mutation = useMutation({
    mutationFn: registrarMatricula,
    onSuccess: (matricula) => {
      setRegistrada(matricula)
      void queryClient.invalidateQueries({ queryKey: ['matricula'] })
      void queryClient.invalidateQueries({ queryKey: ['historial-matricula'] })
      void queryClient.invalidateQueries({ queryKey: ['aula'] })
      void queryClient.invalidateQueries({ queryKey: ['grupo'] })
      void queryClient.invalidateQueries({ queryKey: ['estudiante'] })
      void queryClient.invalidateQueries({ queryKey: ['pago'] })
      void queryClient.invalidateQueries({ queryKey: ['obligacion-pago'] })
      void queryClient.invalidateQueries({ queryKey: ['comprobante-pago'] })
    },
  })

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
    if (!data.requiere_notas_previas) {
      return { notasPrevias: [], error: null }
    }

    const notasPrevias: NotaPreviaMatricula[] = []

    for (const periodo of data.periodos_previos) {
      for (const curso of data.cursos) {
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
      observacion: observacion.trim() || undefined,
      numero_voucher: numeroVoucher.trim(),
      fecha_pago: fechaPago,
      notas_previas: notasPrevias.length > 0 ? notasPrevias : undefined,
    })
  }

  function cerrar() {
    if (mutation.isPending) return
    onClose()
  }

  const columnasHistorial: DataTableColumn<MatriculaResumen>[] = [
    {
      key: 'codigo',
      label: 'Código',
      render: (row) => <span>{row.codigo_matricula ?? '-'}</span>,
    },
    {
      key: 'periodo',
      label: 'Periodo',
      render: (row) => <span>{row.periodo?.nombre ?? '-'}</span>,
    },
    {
      key: 'grado',
      label: 'Grado',
      render: (row) => (
        <span>
          {row.grado?.nombre ?? '-'}
          {row.seccion?.nombre ? ` · ${row.seccion.nombre}` : ''}
        </span>
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (row) => <Badge tone={row.estado === 'activa' ? 'solid' : 'neutral'}>{row.estado ?? '-'}</Badge>,
    },
    {
      key: 'fecha',
      label: 'Fecha',
      render: (row) => <span>{row.fecha_matricula ? formatDate(row.fecha_matricula) : '-'}</span>,
    },
  ]

  const footer = registrada ? (
    <Button onClick={cerrar}>Cerrar</Button>
  ) : consultaQuery.isError ? (
    <>
      <Button variant="secondary" onClick={cerrar}>
        Cerrar
      </Button>
      <Button onClick={() => void consultaQuery.refetch()}>Reintentar</Button>
    </>
  ) : (
    <>
      <Button variant="secondary" onClick={cerrar} disabled={mutation.isPending}>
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
  )

  return (
    <Modal
      open
      title={registrada ? 'Matrícula registrada' : 'Consulta de matrícula'}
      onClose={cerrar}
      size="lg"
      footer={footer}
    >
      {consultaQuery.isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-10 text-sm text-gray-600">
          <Spinner size="lg" />
          Consultando DNI {dni}...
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

          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-gray-600">DNI {dni}</p>
              <h3 className="truncate text-base font-semibold text-gray-900">
                {consulta.estudiante?.nombre_completo ?? 'Persona sin registro'}
              </h3>
            </div>
            <Badge tone={consulta.tipo_proceso === 'sin_registro' ? 'neutral' : 'solid'}>
              {consulta.tipo_proceso_label}
            </Badge>
          </div>

          {(consulta.motivo_bloqueo ?? consulta.alerta) && (
            <div
              role="alert"
              className="rounded-xl border border-gray-400 bg-gray-50 px-4 py-3 text-sm text-gray-900"
            >
              {consulta.motivo_bloqueo ?? consulta.alerta}
            </div>
          )}

          <section>
            <h3 className="mb-2 text-sm font-semibold text-gray-900">Datos personales</h3>
            {consulta.estudiante ? (
              <dl className="grid gap-x-4 gap-y-3 rounded-xl border border-line-soft p-4 sm:grid-cols-2">
                <Dato label="Código de estudiante" value={consulta.estudiante.codigo_estudiante} />
                <Dato label="DNI" value={consulta.estudiante.dni} />
                <Dato
                  label="Fecha de nacimiento"
                  value={
                    consulta.estudiante.fecha_nacimiento
                      ? formatDate(consulta.estudiante.fecha_nacimiento)
                      : null
                  }
                />
                <Dato label="Sexo" value={consulta.estudiante.sexo} />
                <Dato label="Teléfono" value={consulta.estudiante.telefono} />
                <Dato label="Correo" value={consulta.estudiante.email} />
                <Dato label="Dirección" value={consulta.estudiante.direccion} />
                <Dato label="Estado" value={consulta.estudiante.estado} />
              </dl>
            ) : (
              <p className="rounded-xl border border-line-soft p-4 text-sm text-gray-600">
                No existe una ficha de estudiante para este DNI.
              </p>
            )}
          </section>

          <section>
            <h3 className="mb-2 text-sm font-semibold text-gray-900">Situación institucional</h3>
            <div className="grid gap-3 rounded-xl border border-line-soft p-4">
              <p className="text-sm text-gray-800">{consulta.situacion.resumen || '-'}</p>
              <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                <Dato
                  label="Matrículas registradas"
                  value={String(consulta.situacion.total_matriculas)}
                />
                <Dato
                  label="Estado de la matrícula anterior"
                  value={consulta.situacion.estado_matricula_anterior}
                />
              </dl>

              {consulta.postulacion && (
                <div className="border-t border-line-soft pt-3">
                  <p className="mb-2 text-xs font-medium text-gray-700">
                    Postulación / admisión
                  </p>
                  <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                    <Dato
                      label="Código de admisión"
                      value={consulta.postulacion.codigo_admision}
                    />
                    <Dato
                      label="Estado"
                      value={`${consulta.postulacion.estado ?? '-'}${
                        consulta.postulacion.admitida ? ' · admitido' : ''
                      }`}
                    />
                    <Dato label="Nivel" value={consulta.postulacion.nivel} />
                    <Dato label="Grado admitido" value={consulta.postulacion.grado} />
                    <Dato label="Año lectivo" value={consulta.postulacion.anio_lectivo} />
                    <Dato label="Turno" value={consulta.postulacion.turno_solicitado} />
                  </dl>
                </div>
              )}

              {!consulta.postulacion && consulta.preinscripcion && (
                <div className="border-t border-line-soft pt-3">
                  <p className="mb-2 text-xs font-medium text-gray-700">Preinscripción</p>
                  <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                    <Dato
                      label="Código de solicitud"
                      value={consulta.preinscripcion.codigo_solicitud}
                    />
                    <Dato
                      label="Estado"
                      value={
                        consulta.preinscripcion.estado_nombre ?? consulta.preinscripcion.estado
                      }
                    />
                    <Dato label="Nivel" value={consulta.preinscripcion.nivel} />
                    <Dato label="Grado" value={consulta.preinscripcion.grado} />
                    <Dato label="Año lectivo" value={consulta.preinscripcion.anio_lectivo} />
                    <Dato label="Turno" value={consulta.preinscripcion.turno_solicitado} />
                  </dl>
                </div>
              )}
            </div>
          </section>

          {consulta.matriculas.length > 0 && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-gray-900">Historial académico</h3>
              <div className="max-h-60 overflow-y-auto">
                <DataTable
                  columns={columnasHistorial}
                  rows={consulta.matriculas}
                  rowKey={(row) => row.id}
                  minWidthClassName="min-w-[560px]"
                />
              </div>
            </section>
          )}

          {consulta.periodo && consulta.grado && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-gray-900">
                Datos de la matrícula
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
                  label="Sección"
                  options={[
                    {
                      value: '',
                      label:
                        seccionesDisponibles.length > 0
                          ? 'Selecciona la sección'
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

          {consulta.requiere_notas_previas &&
            consulta.periodo &&
            consulta.periodo.numero > 1 &&
            consulta.periodos_previos.length > 0 && (
              <section>
                <h3 className="mb-1 text-sm font-semibold text-gray-900">
                  Calificaciones previas (opcional)
                </h3>
                <p className="mb-3 text-xs text-gray-600">
                  Ingreso en {consulta.periodo.nombre}: registra las calificaciones de{' '}
                  {consulta.periodos_previos.map((periodo) => periodo.nombre).join(', ')} por
                  curso. Puedes dejar las casillas vacías y continuar con la matrícula.
                </p>

                {consulta.cursos.length === 0 ? (
                  <p className="rounded-xl border border-line-soft p-4 text-sm text-gray-600">
                    No hay cursos activos configurados para {consulta.grado?.nombre ?? 'el grado'}.
                  </p>
                ) : (
                  <div className="grid gap-3">
                    {consulta.cursos.map((curso) => (
                      <div key={curso.id} className="rounded-xl border border-line-soft p-4">
                        <p className="mb-3 text-sm font-semibold text-gray-900">{curso.nombre}</p>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {consulta.periodos_previos.map((periodo) => {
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

          {consulta.puede_registrar && (pagoMatriculaPreview || pensionPreview) && (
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
