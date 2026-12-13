/**
 * Estado completo del Formulario Único de Matrícula (Anexo I, secciones B–I).
 * Cada campo es un string controlado: '' = sin valor (se envía null al backend).
 * Los Sí/No usan '1' / '0' (se convierten a boolean en buildPayload).
 */
/** Contacto de emergencia de la sección H (hasta 4). */
export interface ContactoEmergencia {
  nombre: string
  celular: string
  parentesco: string
}

export interface PreinscripcionForm {
  // Proceso
  anio_lectivo: string
  turno_solicitado: string
  origen_solicitud: string
  // B. Estudiante
  tipo_documento: string
  dni: string
  apellido_paterno: string
  apellido_materno: string
  nombres: string
  sexo: string
  fecha_nacimiento: string
  pais_nacimiento: string
  departamento_nacimiento: string
  provincia_nacimiento: string
  distrito_nacimiento: string
  lengua_materna: string
  segunda_lengua: string
  autoidentificacion_etnica: string
  tiene_discapacidad: string
  certificado_discapacidad: string
  tipo_discapacidad: string
  grado_discapacidad: string
  codigo_certificado: string
  // C. Domicilio
  departamento: string
  provincia: string
  distrito: string
  direccion: string
  tiene_dispositivos: string
  tiene_internet: string
  // D. Representante
  rep_tipo_documento: string
  rep_dni: string
  rep_apellido_paterno: string
  rep_apellido_materno: string
  rep_nombres: string
  rep_sexo: string
  rep_fecha_nacimiento: string
  rep_lengua_materna: string
  rep_segunda_lengua: string
  rep_autoidentificacion_etnica: string
  parentesco: string
  rep_direccion: string
  rep_departamento: string
  rep_provincia: string
  rep_distrito: string
  vive_con_estudiante: string
  rep_celular: string
  rep_numero_celular: string
  rep_email: string
  // F. Servicio solicitado
  modalidad: string
  nivel: string
  ciclo: string
  grado: string
  // G. Académica anterior
  estudio_previo: string
  colegio_procedencia: string
  codigo_modular_anterior: string
  pais_procedencia: string
  departamento_procedencia: string
  provincia_procedencia: string
  distrito_procedencia: string
  ultimo_nivel_cursado: string
  ultimo_grado_cursado: string
  anio_escolar_anterior: string
  situacion_academica: string
  motivo_traslado: string
  // H. Familiar
  con_quien_vive: string
  numero_hermanos: string
  contactos_emergencia: ContactoEmergencia[]
}

export interface StepProps {
  form: PreinscripcionForm
  set: <K extends keyof PreinscripcionForm>(key: K, value: PreinscripcionForm[K]) => void
  errors: Record<string, string>
}

export function createEmptyForm(anioLectivo: string): PreinscripcionForm {
  return {
    anio_lectivo: anioLectivo,
    turno_solicitado: '',
    origen_solicitud: '',
    tipo_documento: 'DNI',
    dni: '',
    apellido_paterno: '',
    apellido_materno: '',
    nombres: '',
    sexo: '',
    fecha_nacimiento: '',
    pais_nacimiento: 'Perú',
    departamento_nacimiento: '',
    provincia_nacimiento: '',
    distrito_nacimiento: '',
    lengua_materna: '',
    segunda_lengua: '',
    autoidentificacion_etnica: '',
    tiene_discapacidad: '',
    certificado_discapacidad: '',
    tipo_discapacidad: '',
    grado_discapacidad: '',
    codigo_certificado: '',
    departamento: '',
    provincia: '',
    distrito: '',
    direccion: '',
    tiene_dispositivos: '',
    tiene_internet: '',
    rep_tipo_documento: 'DNI',
    rep_dni: '',
    rep_apellido_paterno: '',
    rep_apellido_materno: '',
    rep_nombres: '',
    rep_sexo: '',
    rep_fecha_nacimiento: '',
    rep_lengua_materna: '',
    rep_segunda_lengua: '',
    rep_autoidentificacion_etnica: '',
    parentesco: '',
    rep_direccion: '',
    rep_departamento: '',
    rep_provincia: '',
    rep_distrito: '',
    vive_con_estudiante: '',
    rep_celular: '',
    rep_numero_celular: '',
    rep_email: '',
    modalidad: '',
    nivel: '',
    ciclo: '',
    grado: '',
    estudio_previo: '',
    colegio_procedencia: '',
    codigo_modular_anterior: '',
    pais_procedencia: 'Perú',
    departamento_procedencia: '',
    provincia_procedencia: '',
    distrito_procedencia: '',
    ultimo_nivel_cursado: '',
    ultimo_grado_cursado: '',
    anio_escolar_anterior: '',
    situacion_academica: '',
    motivo_traslado: '',
    con_quien_vive: '',
    numero_hermanos: '',
    contactos_emergencia: [{ nombre: '', celular: '', parentesco: '' }],
  }
}
