import { lazy } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { isDocentePortalRoute } from '@/features/navigation/hiddenRoutes'
import { rootFromPath } from '@/features/navigation/modulos'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { useAuthStore, findMenuByRuta, firstAllowedRuta } from '@/stores/auth'
import { PAGE_REGISTRY } from './pageRegistry'
import { canonicalPath } from '@/features/navigation/workspaces'

/** Code-splitting: estas páginas cargan su chunk bajo Suspense (fallback en AppShell). */
const AdministracionPage = lazy(() =>
  import('@/features/administracion/AdministracionPage').then((m) => ({ default: m.AdministracionPage })),
)
const CalendarioPage = lazy(() =>
  import('@/features/anio-lectivo/CalendarioPage').then((m) => ({ default: m.CalendarioPage })),
)
const InstitucionPage = lazy(() =>
  import('@/features/institucion/InstitucionPage').then((m) => ({ default: m.InstitucionPage })),
)
const ModuloPage = lazy(() =>
  import('@/features/navigation/ModuloPage').then((m) => ({ default: m.ModuloPage })),
)
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const PreinscripcionFumPage = lazy(() =>
  import('@/features/preinscripcion/PreinscripcionFumPage').then((m) => ({ default: m.PreinscripcionFumPage })),
)
const TutorEnfoquesPage = lazy(() =>
  import('@/features/docente-portal/TutorEnfoquesPage').then((m) => ({ default: m.TutorEnfoquesPage })),
)
const InformesAcademicosPage = lazy(() =>
  import('@/features/docente-portal/InformesAcademicosPage').then((m) => ({
    default: m.InformesAcademicosPage,
  })),
)
const ConvivenciaDocentePage = lazy(() =>
  import('@/features/docente-portal/ConvivenciaPage').then((m) => ({
    default: m.ConvivenciaPage,
  })),
)
const PlanificacionDocentePage = lazy(() =>
  import('@/features/docente-portal/PlanificacionPage').then((m) => ({
    default: m.PlanificacionPage,
  })),
)
const HorarioDocentePage = lazy(() =>
  import('@/features/docente-portal/HorarioDocentePage').then((m) => ({
    default: m.HorarioDocentePage,
  })),
)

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
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-gray-600">
        No hay secciones disponibles.
      </div>
    )
  }

  return <Navigate to={target} replace />
}

export function MenuRoute() {
  const { pathname: currentPath } = useLocation()
  const pathname = canonicalPath(currentPath)
  const menus = useAuthStore((state) => state.menus)
  const rolSlug = useAuthStore((state) => state.usuario?.rol?.slug)

  if (
    isDocentePortalRoute(pathname) &&
    rolSlug !== 'docente' &&
    !(
      pathname === '/docente/convivencia' &&
      (rolSlug === 'control-diario' || rolSlug === 'bienestar-estudiantil')
    )
  ) return <ForbiddenPage />

  if (
    pathname === '/docente/convivencia' &&
    (rolSlug === 'control-diario' || rolSlug === 'bienestar-estudiantil')
  ) {
    return <ConvivenciaDocentePage />
  }

  // Apartado Tutoría: se habilita por asignación de cargo (el backend valida esTutor).
  if (pathname === '/docente/tutor/enfoques-transversales') return <TutorEnfoquesPage />
  if (pathname === '/docente/informes') return <InformesAcademicosPage />
  if (pathname === '/docente/planificacion') return <PlanificacionDocentePage />
  if (pathname === '/docente/horario') return <HorarioDocentePage />

  if (pathname === '/administracion') return <AdministracionPage />
  if (pathname === '/institucion') return <InstitucionPage />
  if (pathname === '/calendarizacion') return <CalendarioPage />
  if (pathname === '/preinscripcion/formulario') return <PreinscripcionFumPage />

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
