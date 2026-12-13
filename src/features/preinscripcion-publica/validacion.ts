import type { PreinscripcionForm } from './types'

export type Errores = Record<string, string>
type Form = PreinscripcionForm

/**
 * Campos que conservan su valor tal cual: opciones de selects (los valores
 * se usan en lógica y en el admin) y el correo electrónico. Todo lo demás
 * se guarda en mayúsculas.
 */
export const CAMPOS_SIN_MAYUSCULAS = new Set<string>([
  'tipo_documento',
  'rep_tipo_documento',
  'sexo',
  'rep_sexo',
  'parentesco',
  'nivel',
  'ultimo_nivel_cursado',
  'ciclo',
  'grado',
  'ultimo_grado_cursado',
  'modalidad',
  'turno_solicitado',
  'origen_solicitud',
  'estudio_previo',
  'con_quien_vive',
  'vive_con_estudiante',
  'rep_celular',
  'tiene_discapacidad',
  'certificado_discapacidad',
  'tiene_dispositivos',
  'tiene_internet',
  'rep_email',
  'autoidentificacion_etnica',
  'rep_autoidentificacion_etnica',
])

function requerido(form: Form, errores: Errores, campo: keyof Form): void {
  const valor = form[campo]
  if (typeof valor === 'string' && valor.trim() === '') errores[campo] = 'Campo obligatorio'
}

/** Verificación (paso DNI): el pivote que evita solicitudes duplicadas. */
export function validarVerificacion(form: Form): Errores {
  const errores: Errores = {}
  requerido(form, errores, 'tipo_documento')
  requerido(form, errores, 'dni')
  if (!errores.dni && form.tipo_documento === 'DNI' && !/^\d{8}$/.test(form.dni.trim())) {
    errores.dni = 'El DNI debe tener 8 dígitos'
  }
  return errores
}

/** Sección B: datos personales del estudiante. */
export function validarEstudiante(form: Form): Errores {
  const errores: Errores = {}
  requerido(form, errores, 'apellido_paterno')
  requerido(form, errores, 'apellido_materno')
  requerido(form, errores, 'nombres')
  requerido(form, errores, 'sexo')
  requerido(form, errores, 'fecha_nacimiento')
  if (form.tiene_discapacidad === '1') requerido(form, errores, 'tipo_discapacidad')
  if (form.certificado_discapacidad === '1') requerido(form, errores, 'codigo_certificado')
  return errores
}

/** Sección C: domicilio actual. */
export function validarDomicilio(form: Form): Errores {
  const errores: Errores = {}
  requerido(form, errores, 'departamento')
  requerido(form, errores, 'provincia')
  requerido(form, errores, 'distrito')
  requerido(form, errores, 'direccion')
  // «Otro» en provincia/distrito exige escribir el nombre real.
  if (form.provincia.trim().toUpperCase() === 'OTRO') {
    errores.provincia = 'Escribe el nombre de la provincia'
  }
  if (form.distrito.trim().toUpperCase() === 'OTRO') {
    errores.distrito = 'Escribe el nombre del distrito'
  }
  return errores
}

/** Sección D: representante legal completada por la familia en la solicitud. */
export function validarRepresentante(form: Form): Errores {
  const errores: Errores = {}
  requerido(form, errores, 'rep_dni')
  requerido(form, errores, 'rep_apellido_paterno')
  requerido(form, errores, 'rep_apellido_materno')
  requerido(form, errores, 'rep_nombres')
  requerido(form, errores, 'parentesco')
  if (form.rep_celular === '1') requerido(form, errores, 'rep_numero_celular')
  if (
    form.rep_email.trim() !== '' &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.rep_email.trim())
  ) {
    errores.rep_email = 'Correo inválido'
  }
  if (
    form.rep_email.trim() === '' &&
    !(form.rep_celular === '1' && form.rep_numero_celular.trim() !== '')
  ) {
    errores.rep_email = 'Registra al menos un correo o celular de contacto'
  }
  return errores
}

/** Sección F: servicio educativo solicitado. */
export function validarServicio(form: Form): Errores {
  const errores: Errores = {}
  requerido(form, errores, 'modalidad')
  requerido(form, errores, 'nivel')
  requerido(form, errores, 'ciclo')
  requerido(form, errores, 'grado')
  requerido(form, errores, 'turno_solicitado')
  requerido(form, errores, 'origen_solicitud')
  return errores
}

/** Sección G: información académica anterior. */
export function validarAcademica(form: Form): Errores {
  const errores: Errores = {}
  if (form.estudio_previo === '1') requerido(form, errores, 'colegio_procedencia')
  return errores
}

/** Sección H: información familiar (contactos de emergencia completos). */
export function validarFamiliar(form: Form): Errores {
  const errores: Errores = {}
  form.contactos_emergencia.forEach((contacto, indice) => {
    const vacio =
      contacto.nombre.trim() === '' &&
      contacto.celular.trim() === '' &&
      contacto.parentesco.trim() === ''
    if (vacio) return
    if (contacto.nombre.trim() === '') {
      errores[`contactos_emergencia.${indice}.nombre`] = 'Campo obligatorio'
    }
    if (contacto.celular.trim() === '') {
      errores[`contactos_emergencia.${indice}.celular`] = 'Campo obligatorio'
    }
    if (contacto.parentesco.trim() === '') {
      errores[`contactos_emergencia.${indice}.parentesco`] = 'Campo obligatorio'
    }
  })
  return errores
}

/** Junta los errores de varias secciones (un paso puede agrupar varias). */
export function combinar(...listas: Errores[]): Errores {
  return Object.assign({}, ...listas)
}

/** Campos que puede rechazar el backend (422) por sección del Anexo I. */
export const SECCIONES: Record<string, string[]> = {
  verificacion: ['tipo_documento', 'dni'],
  estudiante: [
    'apellido_paterno',
    'apellido_materno',
    'apellidos',
    'nombres',
    'sexo',
    'fecha_nacimiento',
    'pais_nacimiento',
    'departamento_nacimiento',
    'provincia_nacimiento',
    'distrito_nacimiento',
    'lengua_materna',
    'segunda_lengua',
    'autoidentificacion_etnica',
    'tiene_discapacidad',
    'certificado_discapacidad',
    'tipo_discapacidad',
    'grado_discapacidad',
    'codigo_certificado',
  ],
  domicilio: ['departamento', 'provincia', 'distrito', 'direccion', 'tiene_dispositivos', 'tiene_internet'],
  representante: [
    'rep_tipo_documento',
    'rep_dni',
    'rep_apellido_paterno',
    'rep_apellido_materno',
    'rep_apellidos',
    'rep_nombres',
    'rep_sexo',
    'rep_fecha_nacimiento',
    'parentesco',
    'rep_direccion',
    'rep_departamento',
    'rep_provincia',
    'rep_distrito',
    'vive_con_estudiante',
    'rep_celular',
    'rep_numero_celular',
    'rep_email',
  ],
  servicio: ['modalidad', 'nivel', 'ciclo', 'grado', 'turno_solicitado', 'origen_solicitud'],
  academica: [
    'estudio_previo',
    'colegio_procedencia',
    'codigo_modular_anterior',
    'pais_procedencia',
    'departamento_procedencia',
    'provincia_procedencia',
    'distrito_procedencia',
    'ultimo_nivel_cursado',
    'ultimo_grado_cursado',
    'anio_escolar_anterior',
    'situacion_academica',
    'motivo_traslado',
  ],
  familiar: ['con_quien_vive', 'numero_hermanos', 'contactos_emergencia'],
}

/** Etapa de un campo ante un error 422: 'contactos_emergencia.*' cae en su sección. */
export function etapaDeCampo(campo: string, camposPorEtapa: string[][], porDefecto: number): number {
  if (campo.startsWith('contactos_emergencia')) {
    const indice = camposPorEtapa.findIndex((campos) => campos.includes('contactos_emergencia'))
    if (indice >= 0) return indice
    return porDefecto
  }
  for (let etapa = 0; etapa < camposPorEtapa.length; etapa++) {
    if (camposPorEtapa[etapa].includes(campo)) return etapa
  }
  return porDefecto
}

/** Cambio controlado de un campo: mayúsculas y reinicio de ciclo/grado al cambiar nivel. */
export function aplicarCambio<K extends keyof Form>(form: Form, campo: K, valor: Form[K]): Form {
  const siguiente: Form = { ...form }
  siguiente[campo] = (
    CAMPOS_SIN_MAYUSCULAS.has(campo) || typeof valor !== 'string'
      ? valor
      : (valor.toUpperCase() as Form[K])
  ) as Form[K]
  if ((campo as string) === 'nivel') {
    siguiente.ciclo = ''
    siguiente.grado = ''
  }
  return siguiente
}

/** Quita del mapa de errores el campo tocado (y sus dependientes). */
export function limpiarErrores(prev: Errores, campo: keyof Form): Errores {
  const claves = [campo as string]
  if ((campo as string) === 'nivel') claves.push('ciclo', 'grado')
  const prefijo = `${campo as string}.`
  const afectadas = Object.keys(prev).filter(
    (clave) => claves.includes(clave) || clave.startsWith(prefijo),
  )
  if (afectadas.length === 0) return prev
  const copia = { ...prev }
  for (const clave of afectadas) delete copia[clave]
  return copia
}
