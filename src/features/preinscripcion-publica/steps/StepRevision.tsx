import type { PreinscripcionForm, StepProps } from '../types'

interface Props extends StepProps {
  onEditar: (etapa: number) => void
}

function mostrar(valor: string): string {
  return valor.trim() === '' ? '—' : valor
}

function siNo(valor: string): string {
  return valor === '1' ? 'Sí' : valor === '0' ? 'No' : '—'
}

function fecha(valor: string): string {
  return valor === '' ? '—' : valor.split('-').reverse().join('/')
}

function nombresPropios(form: PreinscripcionForm, prefijo = ''): string {
  const apellidos = [`${prefijo}apellido_paterno`, `${prefijo}apellido_materno`]
    .map((campo) => form[campo as keyof PreinscripcionForm])
    .filter((valor) => typeof valor === 'string' && valor.trim() !== '')
    .join(' ')
  const nombres = form[`${prefijo}nombres` as keyof PreinscripcionForm]
  return `${apellidos} ${nombres}`.trim()
}

interface Seccion {
  titulo: string
  etapa: number
  filas: Array<[string, string]>
}

function construirSecciones(form: PreinscripcionForm): Seccion[] {
  const secciones: Seccion[] = [
    {
      titulo: 'Estudiante',
      etapa: 0,
      filas: [
        ['Apellidos y nombres', nombresPropios(form) || '—'],
        [form.tipo_documento === 'DNI' ? 'DNI' : 'Documento', mostrar(form.dni)],
        ['Fecha de nacimiento', fecha(form.fecha_nacimiento)],
        ['Sexo', form.sexo === 'M' ? 'Masculino' : form.sexo === 'F' ? 'Femenino' : '—'],
        ['Nacimiento', `${mostrar(form.pais_nacimiento)}${form.departamento_nacimiento ? ` · ${form.departamento_nacimiento}` : ''}`],
        ['Lengua materna', mostrar(form.lengua_materna)],
        ['Discapacidad', siNo(form.tiene_discapacidad)],
      ],
    },
    {
      titulo: 'Domicilio',
      etapa: 1,
      filas: [
        ['Dirección', mostrar(form.direccion)],
        ['Ubicación', [form.departamento, form.provincia, form.distrito].filter(Boolean).join(' · ') || '—'],
        ['Dispositivos electrónicos', siNo(form.tiene_dispositivos)],
        ['Internet en casa', siNo(form.tiene_internet)],
      ],
    },
    {
      titulo: 'Representante',
      etapa: 2,
      filas: [
        ['Apellidos y nombres', nombresPropios(form, 'rep_') || '—'],
        ['Documento', mostrar(form.rep_dni)],
        ['Parentesco', mostrar(form.parentesco)],
        ['Celular', form.rep_celular === '1' ? mostrar(form.rep_numero_celular) : '—'],
        ['Correo', mostrar(form.rep_email)],
      ],
    },
    {
      titulo: 'Familiar',
      etapa: 3,
      filas: [
        ['Con quién vive', mostrar(form.con_quien_vive)],
        ['Hermanos', mostrar(form.numero_hermanos)],
        [
          'Contactos de emergencia',
          form.contactos_emergencia
            .filter((contacto) => contacto.nombre.trim() !== '')
            .map(
              (contacto) =>
                `${contacto.nombre} · ${contacto.celular} · ${contacto.parentesco || '—'}`,
            )
            .join(' | ') || '—',
        ],
      ],
    },
  ]

  return secciones
}

/** Etapa final: resumen de los datos del padre, con acceso de vuelta. */
export function StepRevision({ form, onEditar }: Props) {
  const secciones = construirSecciones(form)

  return (
    <section>
      <div className="flex flex-wrap items-baseline gap-4">
        <h2 className="text-xl font-semibold text-gray-900">Revisar y enviar</h2>
        <p className="text-sm text-gray-600">
          Verifica los datos; puedes volver a cualquier sección antes de enviar.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {secciones.map((seccion) => (
          <div key={seccion.titulo} className="rounded-3xl border border-gray-200 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-gray-900">{seccion.titulo}</h3>
              <button
                type="button"
                onClick={() => onEditar(seccion.etapa)}
                className="cursor-pointer text-xs text-gray-600 underline-offset-2 transition-colors duration-200 hover:text-gray-900 hover:underline"
              >
                Editar
              </button>
            </div>
            <dl className="mt-2">
              {seccion.filas.map(([etiqueta, valor]) => (
                <div
                  key={etiqueta}
                  className="flex items-baseline justify-between gap-4 border-t border-gray-100 py-2 first:border-t-0"
                >
                  <dt className="shrink-0 text-xs text-gray-600">{etiqueta}</dt>
                  <dd className="text-left text-sm break-words text-gray-900">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <p className="mt-6 max-w-prose text-xs text-gray-600">
        Al enviar, la solicitud quedará en estado{' '}
        <span className="font-medium text-gray-900">Pendiente</span> y la institución completará el
        servicio solicitado.
      </p>
    </section>
  )
}
