import { Navigate, useLocation } from 'react-router-dom'
import { AdministracionPage } from '@/features/administracion/AdministracionPage'
import { CalendarioPage } from '@/features/anio-lectivo/CalendarioPage'
import { InstitucionPage } from '@/features/institucion/InstitucionPage'
import { ModuloPage } from '@/features/navigation/ModuloPage'
import { rootFromPath } from '@/features/navigation/modulos'
import { DashboardPage } from '@/pages/DashboardPage'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { useAuthStore, findMenuByRuta, firstAllowedRuta } from '@/stores/auth'
import { PAGE_REGISTRY } from './pageRegistry'

const ADMIN_TAB_ROUTES: Record<string, string> = {
  '/usuarios': 'usuarios',
  '/roles': 'roles',
  '/permiso': 'permiso',
  '/sesion': 'sesion',
}

export function HomeRedirect() {
  const menus = useAuthStore((state) => state.menus)
  const target = firstAllowedRuta(menus)

  if (!target) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-zinc-500">
        No hay secciones disponibles.
      </div>
    )
  }

  return <Navigate to={target} replace />
}

export function MenuRoute() {
  const { pathname } = useLocation()
  const menus = useAuthStore((state) => state.menus)

  if (pathname === '/administracion') return <AdministracionPage />
  if (pathname === '/institucion') return <InstitucionPage />
  if (pathname === '/calendarizacion') return <CalendarioPage />

  const root = rootFromPath(menus, pathname)
  if (root) return <ModuloPage root={root} />

  const adminTab = ADMIN_TAB_ROUTES[pathname]
  if (adminTab) return <Navigate to={`/administracion?adminTab=${adminTab}`} replace />

  const menu = findMenuByRuta(menus, pathname)

  if (!menu) return <NotFoundPage />
  if (!menu.permisos.ver) return <ForbiddenPage />
  if (pathname === '/dashboard') return <DashboardPage />

  const Page = PAGE_REGISTRY[pathname]
  if (Page) return <Page />

  return <PlaceholderPage title={menu.nombre} />
}
