import type { CrudConfig, FieldConfig } from '@/features/crud/types'
import {
  conQuienVive,
  modalidad,
  nivel,
  origen,
  sexo,
  tipoDocumento,
  turno,
} from '@/features/preinscripcion-publica/options'

/**
 * Las opciones del Anexo I traen un "Selecciona…" inicial; CrudFormModal ya
 * agrega su propio vacío, así que se recorta.
 */
const sinVacio = (opciones: typeof sexo) => opciones.slice(1)

const ciclos: FieldConfig = {
  name: 'ciclo',
  label: 'Ciclo',
  type: 'select',
  options: ['I', 'II', 'III', 'IV', 'V', 'VI'].map((valor) => ({ value: valor, label: valor })),
}

const grados: FieldConfig = {
  name: 'grado',
  label: 'Grado',
  type: 'select',
  options: ['1', '2', '3', '4', '5', '6'].map((valor) => ({ value: valor, label: `${valor}°` })),
}

/** "aprobado" se muestra como "Completado" (lo que ve la secretaría). */
const estados = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_revision', label: 'En revisión' },
  { value: 'observado', label: 'Observado' },
  { value: 'aprobado', label: 'Completado' },
  { value: 'rechazado', label: 'Rechazado' },
]

const campos: FieldConfig[] = [
  // ---- Proceso y pago ----
  { section: 'Proceso y pago', name: 'anio_lectivo', label: 'Año lectivo', type: 'text', maxLength: 10 },
  { name: 'fecha_solicitud', label: 'Fecha de solicitud', type: 'date' },
  { name: 'hora_solicitud', label: 'Hora de solicitud', type: 'text', maxLength: 8, placeholder: 'HH:MM:SS' },
  { name: 'canal', label: 'Canal', type: 'text', maxLength: 20 },
  { name: 'numero_voucher', label: 'Número de voucher', type: 'text', maxLength: 30, placeholder: 'Ej. VCH-001234' },
  { name: 'monto_pago', label: 'Monto pagado (S/)', type: 'number', min: 0 },
  { name: 'turno_solicitado', label: 'Turno', type: 'select', options: sinVacio(turno) },
  { name: 'origen_solicitud', label: 'Tipo de ingreso', type: 'select', options: sinVacio(origen) },
  { name: 'aula_seccion', label: 'Aula / sección', type: 'text', maxLength: 50 },
  { name: 'estado', label: 'Estado', type: 'select', required: true, options: estados },
  { name: 'observaciones', label: 'Observaciones (nota interna)', type: 'textarea', maxLength: 2000 },
  { name: 'responsable_revision', label: 'Responsable de revisión', type: 'text', maxLength: 100 },
  { name: 'fecha_revision', label: 'Fecha de revisión', type: 'date' },
  { name: 'resultado', label: 'Resultado', type: 'text', maxLength: 100 },
  { name: 'motivo_observacion', label: 'Motivo de observación', type: 'textarea', maxLength: 255 },
  { name: 'fecha_respuesta', label: 'Fecha de respuesta', type: 'date' },

  // ---- B. Datos del estudiante ----
  { section: 'B. Datos del estudiante', name: 'tipo_documento', label: 'Tipo de documento', type: 'select', options: sinVacio(tipoDocumento) },
  { name: 'dni', label: 'DNI', type: 'text', required: true, maxLength: 15 },
  { name: 'apellidos', label: 'Apellidos', type: 'text', required: true, maxLength: 100 },
  { name: 'nombres', label: 'Nombres', type: 'text', required: true, maxLength: 100 },
  { name: 'sexo', label: 'Sexo', type: 'select', required: true, options: sinVacio(sexo) },
  { name: 'fecha_nacimiento', label: 'Fecha de nacimiento', type: 'date' },
  { name: 'pais_nacimiento', label: 'País de nacimiento', type: 'text', maxLength: 60 },
  { name: 'departamento_nacimiento', label: 'Departamento de nacimiento', type: 'text', maxLength: 60 },
  { name: 'provincia_nacimiento', label: 'Provincia de nacimiento', type: 'text', maxLength: 60 },
  { name: 'distrito_nacimiento', label: 'Distrito de nacimiento', type: 'text', maxLength: 60 },
  { name: 'ubigeo_nacimiento', label: 'Ubigeo de nacimiento', type: 'text', maxLength: 10 },
  { name: 'lengua_materna', label: 'Lengua materna', type: 'text', maxLength: 60 },
  { name: 'segunda_lengua', label: 'Segunda lengua', type: 'text', maxLength: 60 },
  { name: 'autoidentificacion_etnica', label: 'Autoidentificación étnica', type: 'text', maxLength: 60 },
  { name: 'tiene_discapacidad', label: 'Tiene discapacidad', type: 'checkbox' },
  { name: 'certificado_discapacidad', label: 'Cuenta con certificado de discapacidad', type: 'checkbox' },
  { name: 'tipo_discapacidad', label: 'Tipo de discapacidad', type: 'text', maxLength: 60 },
  { name: 'grado_discapacidad', label: 'Grado de discapacidad', type: 'text', maxLength: 60 },
  { name: 'codigo_certificado', label: 'Código de certificado', type: 'text', maxLength: 50 },

  // ---- C. Domicilio actual ----
  { section: 'C. Domicilio actual', name: 'departamento', label: 'Departamento', type: 'text', maxLength: 60 },
  { name: 'provincia', label: 'Provincia', type: 'text', maxLength: 60 },
  { name: 'distrito', label: 'Distrito', type: 'text', maxLength: 60 },
  { name: 'ubigeo', label: 'Ubigeo', type: 'text', maxLength: 10 },
  { name: 'direccion', label: 'Dirección', type: 'text', maxLength: 150 },
  { name: 'tiene_dispositivos', label: 'Tiene dispositivos electrónicos', type: 'checkbox' },
  { name: 'tiene_internet', label: 'Tiene internet en casa', type: 'checkbox' },

  // ---- D. Representante legal ----
  { section: 'D. Representante legal', name: 'rep_tipo_documento', label: 'Tipo de documento', type: 'select', options: sinVacio(tipoDocumento) },
  { name: 'rep_dni', label: 'DNI del representante', type: 'text', maxLength: 15 },
  { name: 'rep_apellidos', label: 'Apellidos del representante', type: 'text', maxLength: 100 },
  { name: 'rep_nombres', label: 'Nombres del representante', type: 'text', maxLength: 100 },
  { name: 'rep_sexo', label: 'Sexo del representante', type: 'select', options: sinVacio(sexo) },
  { name: 'rep_fecha_nacimiento', label: 'Fecha de nacimiento', type: 'date' },
  { name: 'rep_lengua_materna', label: 'Lengua materna', type: 'text', maxLength: 60 },
  { name: 'rep_segunda_lengua', label: 'Segunda lengua', type: 'text', maxLength: 60 },
  { name: 'rep_autoidentificacion_etnica', label: 'Autoidentificación étnica', type: 'text', maxLength: 60 },
  { name: 'parentesco', label: 'Parentesco', type: 'text', maxLength: 50, placeholder: 'Ej. Madre, Padre, Tutor' },
  { name: 'rep_direccion', label: 'Dirección', type: 'text', maxLength: 150 },
  { name: 'rep_departamento', label: 'Departamento', type: 'text', maxLength: 60 },
  { name: 'rep_provincia', label: 'Provincia', type: 'text', maxLength: 60 },
  { name: 'rep_distrito', label: 'Distrito', type: 'text', maxLength: 60 },
  { name: 'rep_ubigeo', label: 'Ubigeo', type: 'text', maxLength: 10 },
  { name: 'vive_con_estudiante', label: 'Vive con el estudiante', type: 'checkbox' },
  { name: 'rep_celular', label: 'Tiene celular', type: 'checkbox' },
  { name: 'rep_numero_celular', label: 'Número de celular', type: 'text', maxLength: 20 },
  { name: 'rep_email', label: 'Correo del representante', type: 'text', maxLength: 100 },

  // ---- F. Servicio educativo ----
  { section: 'F. Servicio educativo', name: 'modalidad', label: 'Modalidad', type: 'select', options: sinVacio(modalidad) },
  { name: 'nivel', label: 'Nivel', type: 'select', options: sinVacio(nivel) },
  ciclos,
  grados,

  // ---- G. Información académica anterior ----
  { section: 'G. Información académica anterior', name: 'estudio_previo', label: 'Estudió antes', type: 'checkbox' },
  { name: 'colegio_procedencia', label: 'Colegio de procedencia', type: 'text', maxLength: 150 },
  { name: 'codigo_modular_anterior', label: 'Código modular anterior', type: 'text', maxLength: 20 },
  { name: 'pais_procedencia', label: 'País de procedencia', type: 'text', maxLength: 60 },
  { name: 'departamento_procedencia', label: 'Departamento de procedencia', type: 'text', maxLength: 60 },
  { name: 'provincia_procedencia', label: 'Provincia de procedencia', type: 'text', maxLength: 60 },
  { name: 'distrito_procedencia', label: 'Distrito de procedencia', type: 'text', maxLength: 60 },
  { name: 'ultimo_nivel_cursado', label: 'Último nivel cursado', type: 'text', maxLength: 30 },
  { name: 'ultimo_grado_cursado', label: 'Último grado cursado', type: 'text', maxLength: 30 },
  { name: 'anio_escolar_anterior', label: 'Año escolar anterior', type: 'text', maxLength: 10 },
  { name: 'situacion_academica', label: 'Situación académica', type: 'text', maxLength: 60 },
  { name: 'motivo_traslado', label: 'Motivo de traslado', type: 'text', maxLength: 150 },
  { name: 'documento_estudios', label: 'Documento de estudios', type: 'text', maxLength: 255 },

  // ---- H. Información familiar ----
  { section: 'H. Información familiar', name: 'vive_ambos_padres', label: 'Vive con ambos padres', type: 'checkbox' },
  { name: 'con_quien_vive', label: 'Con quién vive', type: 'select', options: sinVacio(conQuienVive) },
  { name: 'numero_hermanos', label: 'Número de hermanos', type: 'number', min: 0, max: 30 },
  { name: 'lugar_entre_hermanos', label: 'Lugar entre hermanos', type: 'number', min: 0, max: 30 },
  { name: 'contacto_emergencia', label: 'Contacto de emergencia', type: 'text', maxLength: 100 },
  { name: 'telefono_emergencia', label: 'Teléfono de emergencia', type: 'text', maxLength: 20 },
  { name: 'parentesco_contacto', label: 'Parentesco del contacto', type: 'text', maxLength: 50 },

  // ---- I. Salud ----
  { section: 'I. Salud y atención', name: 'requiere_apoyo', label: 'Requiere apoyo adicional', type: 'checkbox' },
  { name: 'tipo_apoyo', label: 'Tipo de apoyo', type: 'text', maxLength: 150 },
  { name: 'tiene_alergia', label: 'Tiene alergias', type: 'checkbox' },
  { name: 'alergia_detalle', label: 'Detalle de alergia', type: 'text', maxLength: 150 },
  { name: 'necesita_adaptacion', label: 'Necesita adaptación razonable', type: 'checkbox' },
  { name: 'adaptacion_descripcion', label: 'Descripción de adaptación', type: 'text', maxLength: 150 },
]

export const preinscripcionConfig: CrudConfig = {
  resource: 'preinscripcion',
  ruta: '/preinscripcion',
  title: 'Preinscripciones',
  singular: 'preinscripción',
  description:
    'Solicitudes de la web pública: busca por DNI o código, abre el Formulario Único de Matrícula y completa el servicio, el voucher y la cuenta del apoderado.',
  queryKey: 'preinscripcion',
  initialSort: 'id',
  initialDirection: 'desc',
  perPage: 10,
  searchField: (valor) => (/^\d+$/.test(valor.trim()) ? 'dni' : 'codigo_solicitud'),
  searchPlaceholder: 'Buscar por DNI o código…',
  hideCreate: true,
  columns: [
    { key: 'codigo_solicitud', label: 'Código' },
    { key: 'estudiante', label: 'Estudiante', kind: 'text', parts: ['nombres', 'apellidos'] },
    { key: 'dni', label: 'DNI' },
    { key: 'servicio', label: 'Servicio', kind: 'text', parts: ['nivel', 'grado'] },
    { key: 'turno_solicitado', label: 'Turno' },
    { key: 'estado_nombre', label: 'Estado', kind: 'badge' },
    { key: 'fecha_solicitud', label: 'Fecha', kind: 'date' },
    { key: 'numero_voucher', label: 'Voucher' },
    { key: 'monto_pago', label: 'Monto (S/)', numeric: true },
  ],
  fields: campos,
  /**
   * Los booleanos se envían como '1'/'0': required_if del backend compara
   * estricto con booleanos JSON y no dispararía (mismo fix que el flujo público).
   */
  beforeSubmit: (payload) => {
    for (const campo of campos) {
      if (campo.type === 'checkbox' && campo.name in payload) {
        payload[campo.name] = payload[campo.name] ? '1' : '0'
      }
    }
    return payload
  },
}
