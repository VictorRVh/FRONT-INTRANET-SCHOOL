import type { Menu } from '@/lib/types'
import { firstAllowedRuta } from '@/stores/auth'

export type WorkspaceId = 'intranet' | 'aula-virtual'

export const DOCENTE_INTRANET_ROUTES = [
  '/docente/hoy',
  '/docente/grupos',
  '/docente/planificacion',
  '/docente/evaluacion',
  '/docente/asistencia',
  '/docente/horario',
  '/docente/tutor/enfoques-transversales',
  '/docente/informes',
] as const

export const DOCENTE_AULA_ROUTES = ['/docente/aula-virtual'] as const

export const AULA_WORKSPACE_ROUTES = [
  ...DOCENTE_AULA_ROUTES,
  '/estudiante/aula-virtual',
] as const

const DOCENTE_ROUTE_LABELS: Record<string, string> = {
  '/docente/hoy': 'Inicio',
  '/docente/grupos': 'Mis asignaciones',
  '/docente/planificacion': 'Programación de sesiones',
  '/docente/evaluacion': 'Notas',
  '/docente/asistencia': 'Asistencia',
  '/docente/horario': 'Horario',
  '/docente/informes': 'Informes académicos',
  '/docente/tutor/enfoques-transversales': 'Evaluación de Enfoques Transversales',
  '/docente/aula-virtual': 'Aula Virtual',
}

export function canonicalPath(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path.startsWith('/intranet/')) return path.slice('/intranet'.length)
  if (path === '/intranet') return '/'
  if (path.startsWith('/aula-virtual/')) return path.slice('/aula-virtual'.length)
  if (path === '/aula-virtual') return '/'
  return path
}

export function workspaceFromPath(pathname: string): WorkspaceId | null {
  if (pathname === '/intranet' || pathname.startsWith('/intranet/')) return 'intranet'
  if (pathname === '/aula-virtual' || pathname.startsWith('/aula-virtual/')) return 'aula-virtual'
  return null
}

export function pathInWorkspace(workspace: WorkspaceId, pathname: string): string {
  const path = canonicalPath(pathname)
  return `/${workspace}${path === '/' ? '' : path}`
}

export function workspaceForContentPath(pathname: string): WorkspaceId {
  return (AULA_WORKSPACE_ROUTES as readonly string[]).includes(canonicalPath(pathname))
    ? 'aula-virtual'
    : 'intranet'
}

function canViewPath(menus: Menu[], path: string): boolean {
  return menus.some((menu) => menu.ruta === path && menu.permisos.ver)
}

export function accessibleWorkspaces(
  menus: Menu[],
  rolSlug?: string | null,
): Record<WorkspaceId, boolean> {
  if (rolSlug === 'docente') {
    return {
      intranet: DOCENTE_INTRANET_ROUTES.some((path) => canViewPath(menus, path)),
      'aula-virtual': DOCENTE_AULA_ROUTES.some((path) => canViewPath(menus, path)),
    }
  }

  return {
    intranet: menus.some(
      (menu) => menu.permisos.ver && menu.ruta && !isAulaWorkspaceRoute(menu.ruta),
    ),
    'aula-virtual': menus.some(
      (menu) => menu.permisos.ver && menu.ruta && isAulaWorkspaceRoute(menu.ruta),
    ),
  }
}

export function isAulaWorkspaceRoute(pathname: string): boolean {
  return (AULA_WORKSPACE_ROUTES as readonly string[]).includes(canonicalPath(pathname))
}

export function workspaceHomePath(
  workspace: WorkspaceId,
  menus: Menu[],
  rolSlug?: string | null,
): string | null {
  const canView = (path: string) => canViewPath(menus, path)
  if (workspace === 'intranet' && rolSlug === 'docente') {
    return DOCENTE_INTRANET_ROUTES.find(canView) ?? null
  }
  if (workspace === 'aula-virtual' && rolSlug === 'docente') {
    return DOCENTE_AULA_ROUTES.find(canView) ?? null
  }
  if (workspace === 'aula-virtual') {
    return AULA_WORKSPACE_ROUTES.slice(1).find(canView) ?? null
  }

  const workspaceMenus = menus.filter(
    (menu) =>
      menu.ruta &&
      !isAulaWorkspaceRoute(menu.ruta),
  )
  return firstAllowedRuta(workspaceMenus)
}

export function menusForWorkspace(
  menus: Menu[],
  workspace: WorkspaceId,
  rolSlug?: string | null,
): Menu[] {
  if (rolSlug === 'docente') {
    const routes: readonly string[] =
      workspace === 'intranet' ? DOCENTE_INTRANET_ROUTES : DOCENTE_AULA_ROUTES
    return menus
      .filter((menu) => menu.ruta && routes.includes(menu.ruta) && menu.permisos.ver)
      .map((menu) => ({
        ...menu,
        nombre: DOCENTE_ROUTE_LABELS[menu.ruta ?? ''] ?? menu.nombre,
        menu_padre_id: null,
      }))
  }

  const selected = menus.filter((menu) => {
    if (!menu.ruta || !menu.permisos.ver) return false
    return workspace === 'aula-virtual'
      ? isAulaWorkspaceRoute(menu.ruta)
      : !isAulaWorkspaceRoute(menu.ruta)
  })

  if (workspace === 'aula-virtual') {
    return selected.map((menu) => ({ ...menu, menu_padre_id: null }))
  }

  const includedIds = new Set(selected.map((menu) => menu.id))
  const byId = new Map(menus.map((menu) => [menu.id, menu]))
  selected.forEach((menu) => {
    let parentId = menu.menu_padre_id
    while (parentId !== null) {
      const parent = byId.get(parentId)
      if (!parent || includedIds.has(parent.id)) break
      includedIds.add(parent.id)
      parentId = parent.menu_padre_id
    }
  })

  return menus.filter((menu) => includedIds.has(menu.id))
}
