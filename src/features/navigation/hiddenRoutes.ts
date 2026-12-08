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
  '/grado-area',
  '/curso',
  '/periodo',
  '/grupo',
  '/anio-lectivo',
  '/calendarizacion',
  '/aula',
  '/seccion',
])

export function isHiddenMenu(menu: Menu): boolean {
  if (menu.es_tecnico) return true
  return Boolean(menu.ruta && HIDDEN_ROUTES.has(menu.ruta))
}
