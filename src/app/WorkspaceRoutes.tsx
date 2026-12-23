import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { useAuthStore } from '@/stores/auth'
import {
  accessibleWorkspaces,
  canonicalPath,
  pathInWorkspace,
  workspaceForContentPath,
  workspaceHomePath,
} from '@/features/navigation/workspaces'
import type { WorkspaceId } from '@/features/navigation/workspaces'
import { MenuRoute } from './MenuRoute'

export function WorkspaceGuard({ workspace }: { workspace: WorkspaceId }) {
  const menus = useAuthStore((state) => state.menus)
  const rolSlug = useAuthStore((state) => state.usuario?.rol?.slug)
  const allowed = accessibleWorkspaces(menus, rolSlug)

  if (allowed[workspace]) return <Outlet />

  const other: WorkspaceId = workspace === 'intranet' ? 'aula-virtual' : 'intranet'
  return allowed[other] ? <Navigate to={`/${other}`} replace /> : <ForbiddenPage />
}

export function WorkspaceHome({ workspace }: { workspace: WorkspaceId }) {
  const menus = useAuthStore((state) => state.menus)
  const rolSlug = useAuthStore((state) => state.usuario?.rol?.slug)
  const destination = workspaceHomePath(workspace, menus, rolSlug)

  if (!destination) return <ForbiddenPage />
  return <Navigate to={pathInWorkspace(workspace, destination)} replace />
}

export function WorkspaceMenuRoute({ workspace }: { workspace: WorkspaceId }) {
  const { pathname, search } = useLocation()
  const menus = useAuthStore((state) => state.menus)
  const rolSlug = useAuthStore((state) => state.usuario?.rol?.slug)
  const allowed = accessibleWorkspaces(menus, rolSlug)
  const contentPath = canonicalPath(pathname)
  const expectedWorkspace = workspaceForContentPath(contentPath)

  if (expectedWorkspace !== workspace && allowed[expectedWorkspace]) {
    return (
      <Navigate
        to={`${pathInWorkspace(expectedWorkspace, contentPath)}${search}`}
        replace
      />
    )
  }

  return <MenuRoute />
}

export function LegacyRouteRedirect() {
  const { pathname, search } = useLocation()
  const menus = useAuthStore((state) => state.menus)
  const rolSlug = useAuthStore((state) => state.usuario?.rol?.slug)
  const allowed = accessibleWorkspaces(menus, rolSlug)

  if (pathname === '/') {
    const workspace: WorkspaceId | null = allowed.intranet
      ? 'intranet'
      : allowed['aula-virtual']
        ? 'aula-virtual'
        : null
    if (!workspace) return <ForbiddenPage />
    return <Navigate to={`/${workspace}`} replace />
  }

  const expectedWorkspace = workspaceForContentPath(pathname)
  if (allowed[expectedWorkspace]) {
    return (
      <Navigate
        to={`${pathInWorkspace(expectedWorkspace, pathname)}${search}`}
        replace
      />
    )
  }

  const other: WorkspaceId = expectedWorkspace === 'intranet' ? 'aula-virtual' : 'intranet'
  return allowed[other] ? <Navigate to={`/${other}`} replace /> : <ForbiddenPage />
}
