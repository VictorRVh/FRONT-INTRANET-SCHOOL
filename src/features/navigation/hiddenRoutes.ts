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
  // Tesorería: estos CRUD ya no se muestran; el comprobante se gestiona desde Pagos.
  '/aplicacion-pago',
  '/comprobante-pago',
  '/detalle-comprobante',
  '/correlativo',
  // Se muestra como opción fija del sidebar, no dentro del hub de Tesorería.
  '/datos-institucion',
  // Estos módulos se abren desde el submenú de cada sección (Mis Secciones).
  '/docente/asistencia',
  '/docente/planificacion',
  '/docente/evaluacion',
  '/docente/convivencia',
])

export function isHiddenMenu(menu: Menu): boolean {
  if (menu.es_tecnico) return true
  return Boolean(menu.ruta && HIDDEN_ROUTES.has(menu.ruta))
}

/** El portal docente es exclusivo del rol `docente`. */
export const DOCENTE_PORTAL_PREFIX = '/docente/'

export function isDocentePortalRoute(ruta: string): boolean {
  return ruta.startsWith(DOCENTE_PORTAL_PREFIX)
}

export function isDocentePortalMenu(menu: Menu): boolean {
  return Boolean(menu.ruta && isDocentePortalRoute(menu.ruta))
}

export function menusForRole(menus: Menu[], rolSlug?: string | null): Menu[] {
  if (rolSlug === 'docente') return menus
  return menus.filter((menu) => !isDocentePortalMenu(menu))
}
