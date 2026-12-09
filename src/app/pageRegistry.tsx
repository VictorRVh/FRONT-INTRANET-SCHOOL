import type { ComponentType } from 'react'
import { ajusteExamenConfig } from '@/features/ajuste-examen/config'
import { AnioLectivoPage } from '@/features/anio-lectivo/AnioLectivoPage'
import { apoderadoConfig } from '@/features/apoderado/config'
import { aplicacionPagoConfig } from '@/features/aplicacion-pago/config'
import { archivoEntregaConfig } from '@/features/archivo-entrega/config'
import { asistenciaDetalleConfig } from '@/features/asistencia-detalle/config'
import { asistenciaSesionConfig } from '@/features/asistencia-sesion/config'
import { AulasPage } from '@/features/aula/AulasPage'
import { bloqueHorarioConfig } from '@/features/bloque-horario/config'
import { capacidadConfig } from '@/features/capacidad/config'
import { calificacionConfig } from '@/features/calificacion/config'
import { clienteConfig } from '@/features/cliente/config'
import { comprobantePagoConfig } from '@/features/comprobante-pago/config'
import { competenciaConfig } from '@/features/competencia/config'
import { conceptoPagoConfig } from '@/features/concepto-pago/config'
import { correlativoConfig } from '@/features/correlativo/config'
import { cursoConfig } from '@/features/curso/config'
import { CrudPage } from '@/features/crud/CrudPage'
import type { CrudConfig } from '@/features/crud/types'
import { datosInstitucionConfig } from '@/features/datos-institucion/config'
import { detalleComprobanteConfig } from '@/features/detalle-comprobante/config'
import { desempenoConfig } from '@/features/desempeno/config'
import { diaSemanaConfig } from '@/features/dia-semana/config'
import { docenteConfig } from '@/features/docente/config'
import { egresoConfig } from '@/features/egreso/config'
import { elementoEvaluacionConfig } from '@/features/elemento-evaluacion/config'
import { entregaTareaConfig } from '@/features/entrega-tarea/config'
import { estudianteConfig } from '@/features/estudiante/config'
import { examenConfig } from '@/features/examen/config'
import { gradoAreaConfig } from '@/features/grado-area/config'
import { grupoConfig } from '@/features/grupo/config'
import { historialMatriculaConfig } from '@/features/historial-matricula/config'
import { horarioConfig } from '@/features/horario/config'
import { horarioDetalleConfig } from '@/features/horario-detalle/config'
import { instrumentoEvaluacionConfig } from '@/features/instrumento-evaluacion/config'
import { lecturaConfig } from '@/features/lectura/config'
import { MatriculaPage } from '@/features/matricula/MatriculaPage'
import { nivelConfig } from '@/features/nivel/config'
import { NotificacionesPage } from '@/features/notificaciones/NotificacionesPage'
import { obligacionPagoConfig } from '@/features/obligacion-pago/config'
import { pagoConfig } from '@/features/pago/config'
import { periodoConfig } from '@/features/periodo/config'
import { PermisosPage } from '@/features/permisos/PermisosPage'
import { PreinscripcionPage } from '@/features/preinscripcion/PreinscripcionPage'
import { PreinscripcionMiaPage } from '@/features/preinscripcion/PreinscripcionMiaPage'
import { programacionCompetenciaConfig } from '@/features/programacion-competencia/config'
import { recursoConfig } from '@/features/recurso/config'
import { MenuMatrixPage } from '@/features/roles/MenuMatrixPage'
import { seccionConfig } from '@/features/seccion/config'
import { sesionAcademicaConfig } from '@/features/sesion-academica/config'
import { sesionVirtualConfig } from '@/features/sesion-virtual/config'
import { SesionesPage } from '@/features/sesiones/SesionesPage'
import { tarifaConfig } from '@/features/tarifa/config'
import { tareaConfig } from '@/features/tarea/config'
import { tipoMovimientoMatriculaConfig } from '@/features/tipo-movimiento-matricula/config'
import { tipoRecursoConfig } from '@/features/tipo-recurso/config'
import { UsuariosPage } from '@/features/usuarios/UsuariosPage'

const crudConfigs: Array<[string, CrudConfig]> = [
  ['/periodo', periodoConfig],
  ['/nivel', nivelConfig],
  ['/grado-area', gradoAreaConfig],
  ['/seccion', seccionConfig],
  ['/curso', cursoConfig],
  ['/dia-semana', diaSemanaConfig],
  ['/bloque-horario', bloqueHorarioConfig],
  ['/tipo-recurso', tipoRecursoConfig],
  ['/docente', docenteConfig],
  ['/estudiante', estudianteConfig],
  ['/apoderado', apoderadoConfig],
  ['/cliente', clienteConfig],
  ['/grupo', grupoConfig],
  ['/sesion-academica', sesionAcademicaConfig],
  ['/horario', horarioConfig],
  ['/horario-detalle', horarioDetalleConfig],
  ['/asistencia-sesion', asistenciaSesionConfig],
  ['/asistencia-detalle', asistenciaDetalleConfig],
  ['/tipo-movimiento-matricula', tipoMovimientoMatriculaConfig],
  ['/historial-matricula', historialMatriculaConfig],
  ['/egreso', egresoConfig],
  ['/recurso', recursoConfig],
  ['/sesion-virtual', sesionVirtualConfig],
  ['/tarea', tareaConfig],
  ['/entrega-tarea', entregaTareaConfig],
  ['/archivo-entrega', archivoEntregaConfig],
  ['/lectura', lecturaConfig],
  ['/examen', examenConfig],
  ['/ajuste-examen', ajusteExamenConfig],
  ['/competencia', competenciaConfig],
  ['/programacion-competencia', programacionCompetenciaConfig],
  ['/capacidad', capacidadConfig],
  ['/desempeno', desempenoConfig],
  ['/instrumento-evaluacion', instrumentoEvaluacionConfig],
  ['/elemento-evaluacion', elementoEvaluacionConfig],
  ['/calificacion', calificacionConfig],
  ['/datos-institucion', datosInstitucionConfig],
  ['/concepto-pago', conceptoPagoConfig],
  ['/tarifa', tarifaConfig],
  ['/obligacion-pago', obligacionPagoConfig],
  ['/pago', pagoConfig],
  ['/aplicacion-pago', aplicacionPagoConfig],
  ['/comprobante-pago', comprobantePagoConfig],
  ['/detalle-comprobante', detalleComprobanteConfig],
  ['/correlativo', correlativoConfig],
]

const crudPages: Record<string, ComponentType> = {}
for (const [ruta, config] of crudConfigs) {
  crudPages[ruta] = () => <CrudPage config={config} />
}

export const PAGE_REGISTRY: Record<string, ComponentType> = {
  '/anio-lectivo': AnioLectivoPage,
  '/aula': AulasPage,
  '/roles': MenuMatrixPage,
  '/permiso': PermisosPage,
  '/usuarios': UsuariosPage,
  '/sesion': SesionesPage,
  '/notificacion': NotificacionesPage,
  '/matricula': MatriculaPage,
  '/preinscripcion': PreinscripcionPage,
  '/preinscripcion-mia': PreinscripcionMiaPage,
  ...crudPages,
}
