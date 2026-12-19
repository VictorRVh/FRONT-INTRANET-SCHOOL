import { ArrowLeft, WarningCircle } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Steps } from '@/components/ui/Steps'
import { apiErrorMessage, fieldErrors, http, isValidationError } from '@/lib/http'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { updateOne, viewOne } from '@/features/shared/api'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { Spinner } from '@/components/ui/Spinner'
import {
  buildPayload,
  checkDni,
  checkRepDni,
  registrarPreinscripcion,
} from '@/features/shared/api'
import type { ResultadoRegistro, SolicitudResumen } from '@/features/shared/api'
import { descargarConsentimientoPdf } from '@/features/preinscripcion-publica/consentimientoPdf'
import { createEmptyForm } from '@/features/preinscripcion-publica/types'
import type { PreinscripcionForm, StepProps } from '@/features/preinscripcion-publica/types'
import {
  aplicarCambio,
  combinar,
  etapaDeCampo,
  limpiarErrores,
  validarAcademica,
  validarDomicilio,
  validarEstudiante,
  validarFamiliar,
  validarRepresentante,
  validarServicio,
  validarVerificacion,
} from '@/features/preinscripcion-publica/validacion'
import { StepDomicilio } from '@/features/preinscripcion-publica/steps/StepDomicilio'
import { StepEstudiante } from '@/features/preinscripcion-publica/steps/StepEstudiante'
import { StepFamiliar } from '@/features/preinscripcion-publica/steps/StepFamiliar'
import { StepRevision } from '@/features/preinscripcion-publica/steps/StepRevision'
import { StepVerificacion } from '@/features/preinscripcion-publica/steps/StepVerificacion'
import { StepRepresentante } from '@/features/preinscripcion-publica/steps/StepRepresentante'
import { StepServicio } from '@/features/preinscripcion-publica/steps/StepServicio'
import { StepAcademica } from '@/features/preinscripcion-publica/steps/StepAcademica'
import { CredencialesModal } from './CredencialesModal'
import type { GeneracionCuenta } from './fum'
import { anioLectivo, etapaInicial, registroAForm } from './fum'

const ETAPAS_NUEVO = ['Estudiante', 'Domicilio', 'Representante', 'Familiar', 'Revisar']
const ETAPAS_EDICION = ['Estudiante', 'Domicilio', 'Representante', 'Familiar', 'Servicio y académico', 'Voucher y aceptar']
const CAMPOS_NUEVO = [
  ['tipo_documento', 'dni', 'nombres', 'apellido_paterno', 'apellido_materno', 'sexo', 'fecha_nacimiento'],
  ['departamento', 'provincia', 'distrito', 'direccion'],
  ['rep_dni', 'rep_nombres', 'rep_apellido_paterno', 'rep_apellido_materno', 'parentesco'],
  ['contactos_emergencia', 'con_quien_vive', 'numero_hermanos'],
]
const CAMPOS_EDICION = [
  CAMPOS_NUEVO[0],
  CAMPOS_NUEVO[1],
  ['rep_dni', 'rep_nombres', 'rep_apellido_paterno', 'rep_apellido_materno', 'parentesco'],
  CAMPOS_NUEVO[3],
  ['modalidad', 'nivel', 'ciclo', 'grado', 'turno_solicitado', 'origen_solicitud', 'estudio_previo', 'colegio_procedencia'],
  ['numero_voucher', 'monto_pago'],
]
const VALIDADORES = [validarEstudiante, validarDomicilio, validarRepresentante, validarFamiliar, (form: PreinscripcionForm) => combinar(validarServicio(form), validarAcademica(form)), () => ({})]

interface Registro extends Record<string, unknown> { id?: number }

export function PreinscripcionFumPage() {
  const permisos = useMenuPermissions('/preinscripcion')
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const id = Number(params.get('id')) || null
  const [form, setForm] = useState(() => createEmptyForm(anioLectivo()))
  const [etapa, setEtapa] = useState(0)
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [error, setError] = useState<unknown>(null)
  const [solicitudCargada, setSolicitudCargada] = useState<{
    id: number
    registro?: Registro
    error?: unknown
  } | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [estadoDni, setEstadoDni] = useState<'inicial' | 'consultando' | 'libre' | 'bloqueado'>('inicial')
  const [solicitud, setSolicitud] = useState<SolicitudResumen | null>(null)
  const [estadoRepDni, setEstadoRepDni] = useState<'inicial' | 'consultando' | 'encontrado' | 'libre'>('inicial')
  const [voucher, setVoucher] = useState('')
  const [monto, setMonto] = useState('')
  const [confirmarRechazo, setConfirmarRechazo] = useState(false)
  const [credenciales, setCredenciales] = useState<GeneracionCuenta | null>(null)

  useEffect(() => {
    if (!id || !permisos?.ver) return
    let vigente = true
    void viewOne<Registro>('preinscripcion', id).then((data) => {
      if (!vigente) return
      setSolicitudCargada({ id, registro: data })
      setForm(registroAForm(data))
      setEtapa(etapaInicial(data))
      setVoucher(String(data.numero_voucher ?? ''))
      setMonto(data.monto_pago == null ? '' : String(data.monto_pago))
    }).catch((err) => { if (vigente) setSolicitudCargada({ id, error: err }) })
    return () => { vigente = false }
  }, [id, permisos?.ver])

  const registro = id && solicitudCargada?.id === id ? solicitudCargada.registro ?? null : null
  const errorCarga = id && solicitudCargada?.id === id ? solicitudCargada.error : null
  const cargando = Boolean(id && solicitudCargada?.id !== id)

  if (!(permisos?.ver ?? false)) return <ForbiddenPage />

  function set<K extends keyof PreinscripcionForm>(campo: K, valor: PreinscripcionForm[K]) {
    setForm((anterior) => aplicarCambio(anterior, campo, valor))
    setErrores((anteriores) => limpiarErrores(anteriores, campo))
    setError(null)
    if ((campo as string) === 'dni' || (campo as string) === 'tipo_documento') {
      setEstadoDni('inicial')
      setSolicitud(null)
    }
    if ((campo as string) === 'rep_dni' || (campo as string) === 'rep_tipo_documento') setEstadoRepDni('inicial')
  }

  function etapaPorCampo(campo: string) {
    const campos = id ? CAMPOS_EDICION : CAMPOS_NUEVO
    return etapaDeCampo(campo, campos, id ? 5 : 3)
  }

  async function buscarEstudiante() {
    const erroresDni = validarVerificacion(form)
    setErrores(erroresDni)
    if (Object.keys(erroresDni).length) return
    setEstadoDni('consultando')
    try {
      const respuesta = await checkDni(form.dni)
      setSolicitud(respuesta.solicitud ?? null)
      setEstadoDni(respuesta.existe ? 'bloqueado' : 'libre')
    } catch (err) { setError(err); setEstadoDni('inicial') }
  }

  async function buscarRepresentante() {
    if (!form.rep_dni.trim()) { setErrores({ rep_dni: 'Campo obligatorio' }); return }
    setEstadoRepDni('consultando')
    try {
      const respuesta = await checkRepDni(form.rep_dni.trim())
      if (respuesta.existe && respuesta.representante) {
        const datos = respuesta.representante
        const [paterno, materno] = String((datos as unknown as Record<string, unknown>).rep_apellidos ?? '').split(/\s+(?=\S+$)/)
        setForm((actual) => ({ ...actual, ...Object.fromEntries(Object.entries(datos).filter(([key]) => key in actual)), rep_apellido_paterno: paterno ?? '', rep_apellido_materno: materno ?? '' }))
        setEstadoRepDni('encontrado')
      } else setEstadoRepDni('libre')
    } catch (err) { setError(err); setEstadoRepDni('inicial') }
  }

  function validarPaso(indice: number) {
    if (!id && indice === 0 && estadoDni !== 'libre') {
      setError('Primero busca el DNI para confirmar que la solicitud no exista.')
      return false
    }
    const validator = id ? VALIDADORES[indice] : [
      (value: PreinscripcionForm) => combinar(validarVerificacion(value), validarEstudiante(value)),
      validarDomicilio, validarRepresentante, validarFamiliar, () => ({}),
    ][indice]
    const nuevos = validator?.(form) ?? {}
    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  function avanzar() {
    if (!validarPaso(etapa)) return
    setError(null)
    setEtapa((actual) => Math.min(actual + 1, (id ? ETAPAS_EDICION : ETAPAS_NUEVO).length - 1))
  }

  async function enviarNuevo() {
    const pasos = [0, 1, 2, 3]
    for (const indice of pasos) {
      const validator = [
        (value: PreinscripcionForm) => combinar(validarVerificacion(value), validarEstudiante(value)),
        validarDomicilio, validarRepresentante, validarFamiliar,
      ][indice]
      const validacion = validator(form)
      if (Object.keys(validacion).length) { setErrores(validacion); setEtapa(indice); return }
    }
    if (estadoDni !== 'libre') { setEtapa(0); setError('Primero busca el DNI del estudiante.'); return }
    setGuardando(true)
    try {
      const resultado = await registrarPreinscripcion(buildPayload(form))
      await queryClient.invalidateQueries({ queryKey: ['preinscripcion'] })
      navigate('/preinscripcion', {
        replace: true,
        state: { preinscripcionCreada: resultado satisfies ResultadoRegistro },
      })
    } catch (err) {
      if (isValidationError(err)) {
        const errors = fieldErrors(err); const first = Object.keys(errors)[0]
        setErrores(errors); if (first) setEtapa(etapaPorCampo(first))
      }
      setError(err)
    } finally { setGuardando(false) }
  }

  async function guardarYGenerarCuenta() {
    if (!registro || !id) return
    const requeridoVoucher: Record<string, string> = {}
    if (!voucher.trim()) requeridoVoucher.numero_voucher = 'Campo obligatorio'
    if (!monto.trim() || !Number.isFinite(Number(monto)) || Number(monto) < 1) requeridoVoucher.monto_pago = 'El monto mínimo es S/ 1'
    if (Object.keys(requeridoVoucher).length) { setErrores(requeridoVoucher); return }
    setGuardando(true); setError(null)
    try {
      await updateOne('preinscripcion', { id, ...buildPayload(form), numero_voucher: voucher.trim(), monto_pago: Number(monto) })
      const { data } = await http.post<{ data: GeneracionCuenta }>('/preinscripcion/generar-cuenta', { id, numero_voucher: voucher.trim(), monto_pago: Number(monto) })
      setCredenciales(data.data)
      await queryClient.invalidateQueries({ queryKey: ['preinscripcion'] })
    } catch (err) { setError(err) } finally { setGuardando(false) }
  }

  async function rechazar() {
    if (!id) return
    setGuardando(true)
    try {
      await updateOne('preinscripcion', { id, estado: 'rechazado' })
      await queryClient.invalidateQueries({ queryKey: ['preinscripcion'] })
      navigate('/preinscripcion')
    } catch (err) { setError(err) } finally { setGuardando(false); setConfirmarRechazo(false) }
  }

  /** Consentimiento de una preinscripción ya registrada (paso 1). */
  async function consentimientoExistente() {
    if (!solicitud?.estudiante || !solicitud?.dni) return
    try {
      await descargarConsentimientoPdf({
        estudiante: solicitud.estudiante,
        dniEstudiante: solicitud.dni,
        apoderado: solicitud.apoderado ?? '',
        dniApoderado: solicitud.dni_apoderado ?? '',
      })
    } catch (err) { setError(apiErrorMessage(err)) }
  }

  if (cargando) return <div className="flex justify-center py-12"><Spinner /></div>
  if (errorCarga) return <div role="alert" className="text-sm text-gray-700">{apiErrorMessage(errorCarga)}</div>

  const props: StepProps = { form, set, errors: errores }
  const pasos = id ? ETAPAS_EDICION : ETAPAS_NUEVO
  const descripcionError = error ? apiErrorMessage(error) : ''

  return (
    <div>
      <PageHeader title="Formulario Único de Matrícula" description={id ? `Solicitud ${String(registro?.codigo_solicitud ?? id)}` : 'Nueva solicitud'} action={<Button variant="secondary" onClick={() => navigate('/preinscripcion')}><ArrowLeft size={16} /> Volver</Button>} />
      {descripcionError && <div role="alert" className="mb-4 flex gap-2 text-sm text-gray-700"><WarningCircle size={16} />{descripcionError}</div>}
      <Steps steps={pasos} current={etapa} onStepClick={(destino) => { if (destino <= etapa) setEtapa(destino) }} />
      <div className="mt-6 min-h-96 uppercase">
        {!id && etapa === 0 && <>
          <StepVerificacion {...props} estadoDni={estadoDni} solicitud={solicitud} onBuscar={() => void buscarEstudiante()} onReiniciarDni={() => { set('dni', ''); setEstadoDni('inicial') }} onConsentimiento={() => void consentimientoExistente()} />
          {estadoDni === 'libre' && <div className="mt-8 border-t border-gray-100 pt-6"><StepEstudiante {...props} /></div>}
        </>}
        {etapa === 1 && <StepDomicilio {...props} />}
        {etapa === 2 && <StepRepresentante {...props} estadoRepDni={estadoRepDni} onBuscarRepDni={() => void buscarRepresentante()} />}
        {!id && etapa === 3 && <StepFamiliar {...props} />}
        {id && etapa === 0 && <StepEstudiante {...props} />}
        {id && etapa === 3 && <StepFamiliar {...props} />}
        {id && etapa === 4 && <><StepServicio {...props} /><div className="mt-8 border-t border-gray-100 pt-6"><StepAcademica {...props} /></div></>}
        {id && etapa === 5 && (
          <section className="grid max-w-lg gap-4">
            <h2 className="text-base font-semibold text-gray-900">Voucher y aceptación</h2>
            <Input
              label="Número de voucher"
              value={voucher}
              onChange={(event) => setVoucher(event.target.value.toUpperCase())}
              error={errores.numero_voucher}
              maxLength={30}
            />
            <Input
              label="Monto pagado (S/)"
              type="number"
              min={1}
              step="any"
              value={monto}
              onChange={(event) => setMonto(event.target.value)}
              error={errores.monto_pago}
            />
          </section>
        )}
        {!id && etapa === 4 && <StepRevision {...props} onEditar={(destino) => setEtapa(destino)} />}
      </div>
      <div className="mt-6 flex justify-between border-t border-gray-100 pt-4"><Button variant="secondary" onClick={() => setEtapa((actual) => Math.max(0, actual - 1))} disabled={etapa === 0}>Atrás</Button><div className="flex gap-2">{id && <Button variant="secondary" onClick={() => setConfirmarRechazo(true)} disabled={guardando}>Rechazar</Button>}{etapa < pasos.length - 1 ? <Button onClick={avanzar}>Siguiente</Button> : id ? <Button onClick={() => void guardarYGenerarCuenta()} loading={guardando}>Aceptar</Button> : <Button onClick={() => void enviarNuevo()} loading={guardando}>Enviar solicitud</Button>}</div></div>
      <ConfirmDialog open={confirmarRechazo} title="Rechazar solicitud" message="La solicitud quedará como rechazada." confirmLabel="Rechazar" loading={guardando} error={error} onConfirm={() => void rechazar()} onCancel={() => setConfirmarRechazo(false)} />
      {credenciales && <CredencialesModal credenciales={credenciales.credenciales} nota={credenciales.comprobante ? 'Comprobante emitido.' : null} onClose={() => { setCredenciales(null); navigate('/preinscripcion') }} />}
    </div>
  )
}

