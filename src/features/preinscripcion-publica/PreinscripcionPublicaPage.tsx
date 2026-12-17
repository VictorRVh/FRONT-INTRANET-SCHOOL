import { CheckCircle, Download, WarningCircle } from '@phosphor-icons/react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Steps } from '@/components/ui/Steps'
import { apiErrorMessage, fieldErrors, isValidationError } from '@/lib/http'
import { buildPayload, checkDni, checkRepDni, registrarPreinscripcion } from '@/features/shared/api'
import type { ResultadoRegistro, SolicitudResumen } from '@/features/shared/api'
import { descargarConsentimientoPdf } from './consentimientoPdf'
import { createEmptyForm } from './types'
import type { PreinscripcionForm } from './types'
import {
  SECCIONES,
  aplicarCambio,
  combinar,
  etapaDeCampo as etapaDeCampoCompartida,
  limpiarErrores,
  validarDomicilio,
  validarEstudiante,
  validarFamiliar,
  validarRepresentante,
  validarVerificacion,
} from './validacion'
import { StepDomicilio } from './steps/StepDomicilio'
import { StepEstudiante } from './steps/StepEstudiante'
import { StepFamiliar } from './steps/StepFamiliar'
import { StepRevision } from './steps/StepRevision'
import { StepRepresentante } from './steps/StepRepresentante'
import { StepVerificacion } from './steps/StepVerificacion'

/** 4 pasos para el padre: la verificación abre el paso del estudiante. */
const ETAPAS = ['Estudiante', 'Domicilio', 'Representante', 'Familiar', 'Revisar']
const ULTIMA = ETAPAS.length - 1

/** Año lectivo de la próxima matrícula: desde julio se adelanta al siguiente. */
function anioLectivo(): string {
  const hoy = new Date()
  return String(hoy.getMonth() >= 6 ? hoy.getFullYear() + 1 : hoy.getFullYear())
}

/** Campos de cada etapa: permite saltar a la etapa ante un error 422 del servidor. */
const CAMPOS_POR_ETAPA: string[][] = [
  [...SECCIONES.verificacion, ...SECCIONES.estudiante],
  SECCIONES.domicilio,
  SECCIONES.representante,
  SECCIONES.familiar,
]
function etapaDeCampo(campo: string): number {
  return etapaDeCampoCompartida(campo, CAMPOS_POR_ETAPA, ULTIMA)
}

function validarEtapa(etapa: number, form: PreinscripcionForm): Record<string, string> {
  switch (etapa) {
    case 0:
      return combinar(validarVerificacion(form), validarEstudiante(form))
    case 1:
      return validarDomicilio(form)
    case 2:
      return validarRepresentante(form)
    case 3:
      return validarFamiliar(form)
    default:
      return {}
  }
}

function Marco({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-75">
      <header className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
        <span className="text-sm font-semibold tracking-widest text-gray-900">CRAMER</span>
        <Link
          to="/login"
          className="text-xs text-gray-600 transition-colors duration-200 hover:text-gray-900"
        >
          Iniciar sesión
        </Link>
      </header>
      {children}
    </div>
  )
}

export function PreinscripcionPublicaPage() {
  const [form, setForm] = useState<PreinscripcionForm>(() => createEmptyForm(anioLectivo()))
  const [etapa, setEtapa] = useState(0)
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [estadoDni, setEstadoDni] = useState<'inicial' | 'consultando' | 'libre' | 'bloqueado'>(
    'inicial',
  )
  const [estadoRepDni, setEstadoRepDni] = useState<'inicial' | 'consultando' | 'encontrado' | 'libre'>('inicial')
  const [solicitud, setSolicitud] = useState<SolicitudResumen | null>(null)
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [resultado, setResultado] = useState<ResultadoRegistro | null>(null)
  const [descargandoConsentimiento, setDescargandoConsentimiento] = useState(false)

  function set<K extends keyof PreinscripcionForm>(campo: K, valor: PreinscripcionForm[K]) {
    setForm((prev) => aplicarCambio(prev, campo, valor))
    setErrores((prev) => limpiarErrores(prev, campo))

    if ((campo as string) === 'dni' || (campo as string) === 'tipo_documento') {
      setEstadoDni('inicial')
      setSolicitud(null)
    }
    if ((campo as string) === 'rep_dni' || (campo as string) === 'rep_tipo_documento') setEstadoRepDni('inicial')
    setErrorServidor('')
  }

  function desplazar() {
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: suave ? 'smooth' : 'auto' })
  }

  function irA(destino: number) {
    if (destino > etapa) return
    setErrores({})
    setErrorServidor('')
    setEtapa(destino)
    desplazar()
  }

  function avanzar() {
    if (etapa === 0) {
      const erroresDni = validarVerificacion(form)
      if (Object.keys(erroresDni).length > 0) {
        setErrores(erroresDni)
        return
      }
      if (estadoDni !== 'libre') {
        setErrores({})
        setErrorServidor('Primero busca el DNI para confirmar que no exista una solicitud.')
        return
      }
    }
    const erroresEtapa = validarEtapa(etapa, form)
    if (Object.keys(erroresEtapa).length > 0) {
      setErrores(erroresEtapa)
      return
    }
    setErrores({})
    setErrorServidor('')
    setEtapa((actual) => Math.min(actual + 1, ULTIMA))
    desplazar()
  }

  function retroceder() {
    setErrores({})
    setErrorServidor('')
    setEtapa((actual) => Math.max(0, actual - 1))
    desplazar()
  }

  async function buscarDni() {
    const erroresEtapa = validarVerificacion(form)
    setErrores(erroresEtapa)
    if (Object.keys(erroresEtapa).length > 0) return
    setErrorServidor('')
    setEstadoDni('consultando')
    try {
      const respuesta = await checkDni(form.dni.trim())
      if (respuesta.existe) {
        setSolicitud(respuesta.solicitud ?? null)
        setEstadoDni('bloqueado')
      } else {
        setEstadoDni('libre')
      }
    } catch (error) {
      setErrorServidor(apiErrorMessage(error))
      setEstadoDni('inicial')
    }
  }

  function reiniciarDni() {
    set('dni', '')
  }

  async function buscarRepresentante() {
    const dni = form.rep_dni.trim()
    if (!dni) {
      setErrores({ rep_dni: 'Campo obligatorio' })
      return
    }
    setErrorServidor('')
    setEstadoRepDni('consultando')
    try {
      const respuesta = await checkRepDni(dni)
      if (respuesta.existe && respuesta.representante) {
        const datos = respuesta.representante
        setForm((actual) => ({
          ...actual,
          ...datos,
          rep_fecha_nacimiento: datos.rep_fecha_nacimiento ?? '',
          vive_con_estudiante: datos.vive_con_estudiante == null ? '' : datos.vive_con_estudiante ? '1' : '0',
          rep_celular: datos.rep_celular == null ? '' : datos.rep_celular ? '1' : '0',
        }))
        setEstadoRepDni('encontrado')
      } else setEstadoRepDni('libre')
    } catch (error) {
      setErrorServidor(apiErrorMessage(error))
      setEstadoRepDni('inicial')
    }
  }

  async function enviar() {
    const erroresFinales: Record<string, string> = {}
    for (let etapaActual = 0; etapaActual < ULTIMA; etapaActual++) {
      Object.assign(erroresFinales, validarEtapa(etapaActual, form))
    }
    const primeraClave = Object.keys(erroresFinales)[0]
    if (primeraClave !== undefined) {
      setErrores(erroresFinales)
      setEtapa(etapaDeCampo(primeraClave))
      setErrorServidor('Hay campos pendientes; revisa la sección marcada.')
      desplazar()
      return
    }

    setEnviando(true)
    setErrorServidor('')
    setErrores({})
    try {
      const data = await registrarPreinscripcion(buildPayload(form))
      setResultado(data)
      desplazar()
    } catch (error) {
      if (isValidationError(error)) {
        const erroresCampo = fieldErrors(error)
        const primera = Object.keys(erroresCampo)[0]
        setErrores(erroresCampo)
        if (primera !== undefined) setEtapa(etapaDeCampo(primera))
        setErrorServidor('Revisa los campos señalados.')
        desplazar()
      } else {
        setErrorServidor(apiErrorMessage(error))
      }
    } finally {
      setEnviando(false)
    }
  }

  function reiniciarTodo() {
    setForm(createEmptyForm(anioLectivo()))
    setEtapa(0)
    setErrores({})
    setEstadoDni('inicial')
    setEstadoRepDni('inicial')
    setSolicitud(null)
    setErrorServidor('')
    setResultado(null)
    desplazar()
  }

  /** Paso 5: descarga el modelo de consentimiento para firmar en papel. */
  async function descargarConsentimiento() {
    setDescargandoConsentimiento(true)
    try {
      await descargarConsentimientoPdf({
        estudiante: `${form.nombres} ${form.apellido_paterno} ${form.apellido_materno}`.trim(),
        dniEstudiante: form.dni,
        apoderado: `${form.rep_nombres} ${form.rep_apellido_paterno} ${form.rep_apellido_materno}`.trim(),
        dniApoderado: form.rep_dni,
      })
    } catch (error) {
      setErrorServidor(
        error instanceof Error && error.message
          ? error.message
          : 'No se pudo generar el PDF del consentimiento; intenta nuevamente.',
      )
    } finally {
      setDescargandoConsentimiento(false)
    }
  }

  /** Consentimiento de una preinscripción ya registrada (paso 1). */
  async function consentimientoExistente() {
    if (!solicitud?.estudiante || !solicitud?.dni) return
    setDescargandoConsentimiento(true)
    try {
      await descargarConsentimientoPdf({
        estudiante: solicitud.estudiante,
        dniEstudiante: solicitud.dni,
        apoderado: solicitud.apoderado ?? '',
        dniApoderado: solicitud.dni_apoderado ?? '',
      })
    } catch (error) {
      setErrorServidor(
        error instanceof Error && error.message
          ? error.message
          : 'No se pudo generar el PDF del consentimiento; intenta nuevamente.',
      )
    } finally {
      setDescargandoConsentimiento(false)
    }
  }

  if (resultado) {
    return (
      <Marco>
        <main className="mx-auto w-full max-w-2xl px-4 pb-16">
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_4px_16px_rgba(0,0,0,.06)]">
            <CheckCircle size={48} weight="bold" className="mx-auto text-gray-900" />
            <h1 className="mt-4 text-2xl font-semibold text-gray-900">Preinscripción registrada</h1>
            <p className="mt-2 text-sm text-gray-600">
              Guarda este código; la institución lo usará para dar seguimiento a tu solicitud.
            </p>
            <p className="mt-6 text-xs text-gray-600">Código de solicitud</p>
            <p className="mt-1 text-xl font-semibold text-gray-900">{resultado.codigo_solicitud}</p>
            <div className="mt-4 flex flex-col items-center gap-1 text-sm text-gray-700">
              <span>Fecha: {resultado.fecha_solicitud.split('-').reverse().join('/')}</span>
              <span>Estado: Pendiente de revisión</span>
            </div>
            <Button className="mt-8" onClick={reiniciarTodo}>
              Registrar otra preinscripción
            </Button>
          </div>
        </main>
      </Marco>
    )
  }

  const paso = { form, set, errors: errores }

  return (
    <Marco>
      <main className="mx-auto w-full max-w-4xl px-4 pb-16">
        <div className="rounded-3xl bg-white p-6 shadow-[0_4px_16px_rgba(0,0,0,.06)] md:p-8">
          <div className="flex flex-wrap items-baseline gap-4">
            <p className="text-xs font-semibold tracking-widest text-gray-600">
              PREINSCRIPCIÓN {form.anio_lectivo}
            </p>
            <h1 className="text-2xl font-semibold text-gray-900">
              Formulario Único de Matrícula
            </h1>
          </div>

          <Steps className="mt-8" steps={ETAPAS} current={etapa} onStepClick={irA} />

          {errorServidor && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2 rounded-3xl border border-gray-300 bg-gray-50 px-4 py-4 text-sm text-gray-700"
            >
              <WarningCircle size={16} className="mt-0.5 shrink-0" />
              <span>{errorServidor}</span>
            </div>
          )}

          <div className="mt-6 min-h-96 uppercase">
            {etapa === 0 && (
              <>
                <StepVerificacion
                  {...paso}
                  estadoDni={estadoDni}
                  solicitud={solicitud}
                  onBuscar={() => void buscarDni()}
                  onReiniciarDni={reiniciarDni}
                  onConsentimiento={() => void consentimientoExistente()}
                />
                {estadoDni === 'libre' && (
                  <div className="mt-8 border-t border-gray-100 pt-6">
                    <StepEstudiante {...paso} />
                  </div>
                )}
              </>
            )}
            {etapa === 1 && <StepDomicilio {...paso} />}
            {etapa === 2 && <StepRepresentante {...paso} estadoRepDni={estadoRepDni} onBuscarRepDni={() => void buscarRepresentante()} />}
            {etapa === 3 && <StepFamiliar {...paso} />}
            {etapa === 4 && (
              <>
                <StepRevision {...paso} onEditar={irA} />
                <div className="mt-8 border-t border-gray-100 pt-6">
                  <div className="flex flex-wrap items-baseline gap-4">
                    <h2 className="text-xl font-semibold text-gray-900">
                      Consentimiento de datos personales
                    </h2>
                    <p className="text-sm text-gray-600">
                      Ley N° 29733 — Acuerdo de confidencialidad educativa.
                    </p>
                  </div>
                  <p className="mt-4 text-sm text-gray-700">
                    Descarga el modelo, fírmalo y entrégalo en secretaría junto con tu solicitud.
                  </p>
                  <Button
                    variant="secondary"
                    className="mt-4"
                    loading={descargandoConsentimiento}
                    onClick={() => void descargarConsentimiento()}
                  >
                    <Download size={16} weight="bold" />
                    Descargar modelo de consentimiento
                  </Button>
                </div>
              </>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-6">
            <Button variant="secondary" onClick={retroceder} disabled={etapa === 0}>
              Atrás
            </Button>
            {etapa < ULTIMA ? (
              <Button onClick={avanzar}>Siguiente</Button>
            ) : (
              <Button onClick={() => void enviar()} loading={enviando}>
                Enviar solicitud
              </Button>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-600">
          ¿Necesitas ayuda? Contacta con la institución.
        </p>
      </main>
    </Marco>
  )
}

