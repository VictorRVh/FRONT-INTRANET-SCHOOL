import { lazy, type ComponentType } from 'react'
import { ajusteExamenConfig } from '@/features/ajuste-examen/config'
import { apoderadoConfig } from '@/features/apoderado/config'
import { areaAcademicaConfig } from '@/features/area-academica/config'
import { areaCurricularConfig } from '@/features/area-curricular/config'
import { archivoEntregaConfig } from '@/features/archivo-entrega/config'
import { asistenciaDetalleConfig } from '@/features/asistencia-detalle/config'
import { asistenciaSesionConfig } from '@/features/asistencia-sesion/config'
import { bloqueHorarioConfig } from '@/features/bloque-horario/config'
import { capacidadConfig } from '@/features/capacidad/config'
import { calificacionConfig } from '@/features/calificacion/config'
import { competenciaConfig } from '@/features/competencia/config'
import { conceptoPagoConfig } from '@/features/concepto-pago/config'
import { cursoConfig } from '@/features/curso/config'
import type { CrudConfig } from '@/features/crud/types'
import { desempenoConfig } from '@/features/desempeno/config'
import { diaSemanaConfig } from '@/features/dia-semana/config'
import { docenteConfig } from '@/features/docente/config'
import { egresoConfig } from '@/features/egreso/config'
import { elementoEvaluacionConfig } from '@/features/elemento-evaluacion/config'
import { entregaTareaConfig } from '@/features/entrega-tarea/config'
import { estudianteConfig } from '@/features/estudiante/config'
import { examenConfig } from '@/features/examen/config'
import { gradoConfig } from '@/features/grado/config'
import { grupoConfig } from '@/features/grupo/config'
import { historialMatriculaConfig } from '@/features/historial-matricula/config'
import { horarioDetalleConfig } from '@/features/horario-detalle/config'
import { instrumentoEvaluacionConfig } from '@/features/instrumento-evaluacion/config'
import { lecturaConfig } from '@/features/lectura/config'
import { nivelConfig } from '@/features/nivel/config'
import { obligacionPagoConfig } from '@/features/obligacion-pago/config'
import { periodoConfig } from '@/features/periodo/config'
import { programacionCompetenciaConfig } from '@/features/programacion-competencia/config'
import { recursoConfig } from '@/features/recurso/config'
import { seccionConfig } from '@/features/seccion/config'
import { sesionAcademicaConfig } from '@/features/sesion-academica/config'
import { sesionVirtualConfig } from '@/features/sesion-virtual/config'
import { tareaConfig } from '@/features/tarea/config'
import { tipoMovimientoMatriculaConfig } from '@/features/tipo-movimiento-matricula/config'
import { tipoRecursoConfig } from '@/features/tipo-recurso/config'

const crudConfigs: Array<[string, CrudConfig]> = [
  ['/periodo', periodoConfig],
  ['/nivel', nivelConfig],
  ['/grado', gradoConfig],
  ['/seccion', seccionConfig],
  ['/area-curricular', areaCurricularConfig],
  ['/area-academica', areaAcademicaConfig],
  ['/curso', cursoConfig],
  ['/dia-semana', diaSemanaConfig],
  ['/bloque-horario', bloqueHorarioConfig],
  ['/tipo-recurso', tipoRecursoConfig],
  ['/docente', docenteConfig],
  ['/estudiante', estudianteConfig],
  ['/apoderado', apoderadoConfig],
  ['/grupo', grupoConfig],
  ['/sesion-academica', sesionAcademicaConfig],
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
  ['/concepto-pago', conceptoPagoConfig],
  ['/obligacion-pago', obligacionPagoConfig],
]

/** Envuelve CrudPage en un lazy con su config ya resuelta (chunk por ruta). */
const crudPage = (config: CrudConfig): ComponentType =>
  lazy(() =>
    import('@/features/crud/CrudPage').then((m) => ({
      default: () => <m.CrudPage config={config} />,
    })),
  )

const crudPages: Record<string, ComponentType> = {}
for (const [ruta, config] of crudConfigs) {
  crudPages[ruta] = crudPage(config)
}

/**
 * Code-splitting por ruta (React.lazy): cada página descarga solo su chunk.
 * El fallback de Suspense vive en AppShell (`<PageLoader />`).
 */
export const PAGE_REGISTRY: Record<string, ComponentType> = {
  '/pago': lazy(() =>
    import('@/features/pago/PagoPage').then((m) => ({ default: m.PagoPage })),
  ),
  '/datos-institucion': lazy(() =>
    import('@/features/datos-institucion/DatosInstitucionPage').then((m) => ({
      default: m.DatosInstitucionPage,
    })),
  ),
  '/tarifa': lazy(() =>
    import('@/features/tarifa/TarifaPage').then((m) => ({
      default: m.TarifaPage,
    })),
  ),
  '/horario': lazy(() =>
    import('@/features/horario/HorarioPage').then((m) => ({ default: m.HorarioPage })),
  ),
  '/anio-lectivo': lazy(() =>
    import('@/features/anio-lectivo/AnioLectivoPage').then((m) => ({ default: m.AnioLectivoPage })),
  ),
  '/aula': lazy(() =>
    import('@/features/aula/AulasPage').then((m) => ({ default: m.AulasPage })),
  ),
  '/roles': lazy(() =>
    import('@/features/roles/MenuMatrixPage').then((m) => ({ default: m.MenuMatrixPage })),
  ),
  '/permiso': lazy(() =>
    import('@/features/permisos/PermisosPage').then((m) => ({ default: m.PermisosPage })),
  ),
  '/usuarios': lazy(() =>
    import('@/features/usuarios/UsuariosPage').then((m) => ({ default: m.UsuariosPage })),
  ),
  '/sesion': lazy(() =>
    import('@/features/sesiones/SesionesPage').then((m) => ({ default: m.SesionesPage })),
  ),
  '/notificacion': lazy(() =>
    import('@/features/notificaciones/NotificacionesPage').then((m) => ({ default: m.NotificacionesPage })),
  ),
  '/matricula': lazy(() =>
    import('@/features/matricula/MatriculaPage').then((m) => ({ default: m.MatriculaPage })),
  ),
  '/preinscripcion': lazy(() =>
    import('@/features/preinscripcion/PreinscripcionPage').then((m) => ({ default: m.PreinscripcionPage })),
  ),
  '/docente/hoy': lazy(() =>
    import('@/features/docente-portal/HoyPage').then((m) => ({ default: m.HoyPage })),
  ),
  '/docente/grupos': lazy(() =>
    import('@/features/docente-portal/GruposPage').then((m) => ({ default: m.GruposPage })),
  ),
  '/docente/asistencia': lazy(() =>
    import('@/features/docente-portal/AsistenciaPage').then((m) => ({ default: m.AsistenciaPage })),
  ),
  '/docente/planificacion': lazy(() =>
    import('@/features/docente-portal/PlanificacionPage').then((m) => ({
      default: m.PlanificacionPage,
    })),
  ),
  '/docente/horario': lazy(() =>
    import('@/features/docente-portal/HorarioDocentePage').then((m) => ({
      default: m.HorarioDocentePage,
    })),
  ),
  '/docente/evaluacion': lazy(() =>
    import('@/features/docente-portal/EvaluacionPage').then((m) => ({ default: m.EvaluacionPage })),
  ),
  '/docente/tutor/enfoques-transversales': lazy(() =>
    import('@/features/docente-portal/TutorEnfoquesPage').then((m) => ({
      default: m.TutorEnfoquesPage,
    })),
  ),
  '/docente/informes': lazy(() =>
    import('@/features/docente-portal/InformesAcademicosPage').then((m) => ({
      default: m.InformesAcademicosPage,
    })),
  ),
  '/docente/convivencia': lazy(() =>
    import('@/features/docente-portal/ConvivenciaPage').then((m) => ({
      default: m.ConvivenciaPage,
    })),
  ),
  '/docente/aula-virtual': lazy(() =>
    import('@/features/aula-virtual/AulaVirtualPage').then((m) => ({ default: m.AulaVirtualPage })),
  ),
  '/estudiante/aula-virtual': lazy(() =>
    import('@/features/aula-virtual/AulaVirtualPage').then((m) => ({ default: m.AulaVirtualPage })),
  ),
  ...crudPages,
}
