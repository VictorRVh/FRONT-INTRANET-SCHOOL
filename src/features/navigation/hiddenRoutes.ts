import type { Menu } from '@/lib/types'

/**
 * Rutas que no se muestran en la navegación principal porque pertenecen
 * a un hub, a un proceso o a la bandeja personal.
 */
export const HIDDEN_ROUTES = new Set([
  '/menu',
  '/notificacion',
  '/notificaciones-test',
  '/nivel',
  '/grado',
  '/curso',
  '/periodo',
  '/grupo',
  '/anio-lectivo',
  '/calendarizacion',
  '/aula',
  '/seccion',
  // Asistencia y notas se integran en Mis Secciones.
  '/docente/asistencia',
  '/docente/evaluacion',
  // Tesorería: estos CRUD ya no se muestran; el comprobante se gestiona desde Pagos.
  '/aplicacion-pago',
  '/comprobante-pago',
  '/detalle-comprobante',
  '/correlativo',
  // Se muestra como opción fija del sidebar, no dentro del hub de Tesorería.
  '/datos-institucion',
])

export function isHiddenMenu(menu: Menu): boolean {
  if (menu.es_tecnico) return true
  return Boolean(menu.ruta && HIDDEN_ROUTES.has(menu.ruta))
}
