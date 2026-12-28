import { Suspense, useMemo, useState } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PageLoader } from '@/components/ui/PageLoader'
import { docenteApi } from '@/features/shared/api'
import { useAdminNavigation } from '@/features/administracion/useAdminNavigation'
import { useModuleNavigation } from '@/features/navigation/useModuleNavigation'
import { useBreadcrumbs } from '@/features/navigation/useBreadcrumbs'
import { isTreasuryModule, rootFromPath, tabId } from '@/features/navigation/modulos'
import { PageBackContext } from '@/components/ui/PageBackContext'
import type { PageBackValue } from '@/components/ui/PageBackContext'
import { PageNavigationProvider } from '@/components/ui/PageNavigationContext'
import { useAuthStore } from '@/stores/auth'
import {
  accessibleWorkspaces,
  canonicalPath,
  pathInWorkspace,
} from '@/features/navigation/workspaces'
import type { WorkspaceId } from '@/features/navigation/workspaces'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

interface AppShellProps {
  workspace: WorkspaceId
}

const SIDEBAR_COLLAPSED_KEY = 'cramer_sidebar_collapsed'
const SUBTABS_ASISTENCIA = [
  { id: 'lista', label: 'Tomar lista' },
  { id: 'resumen', label: 'Resumen del mes' },
  { id: 'avisos', label: 'Avisos a Dirección' },
]

export function AppShell({ workspace }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1',
  )
  const [pageBack, setPageBack] = useState<PageBackValue | null>(null)
  const pageBackValue = useMemo(() => ({ back: pageBack, setBack: setPageBack }), [pageBack])
  const breadcrumbs = useBreadcrumbs()
  const { pathname: currentPath } = useLocation()
  const pathname = canonicalPath(currentPath)
  const [params, setParams] = useSearchParams()
  const { tabs, active, selectTab } = useAdminNavigation()
  const menus = useAuthStore((state) => state.menus)
  const rolSlug = useAuthStore((state) => state.usuario?.rol?.slug)
  const availableWorkspaces = accessibleWorkspaces(menus, rolSlug)
  const otherWorkspace: WorkspaceId = workspace === 'intranet' ? 'aula-virtual' : 'intranet'
  const moduleRoot = rootFromPath(menus, pathname)
  const moduleNavigation = useModuleNavigation(moduleRoot)
  const anioTabs = [
    { id: 'anios', label: 'Años' },
    { id: 'calendarizacion', label: 'Calendarización' },
    { id: 'horario', label: 'Horario' },
  ]
  const anioActiveTab = params.get('anioTab') ?? 'anios'

  const docenteTab = params.get('docenteTab')
  const enPortalDocente = pathname.startsWith('/docente')
  const enAulaVirtual = pathname === '/docente/aula-virtual' || pathname === '/estudiante/aula-virtual'
  const gruposDocente = useQuery({
    queryKey: ['docente', 'grupos'],
    queryFn: docenteApi.grupos,
    enabled: enPortalDocente && !enAulaVirtual,
  })
  const docenteGrupo = Number(params.get('grupo')) || 0
  const esDetalleSeccion = pathname === '/docente/grupos' && docenteGrupo > 0
  // RN-12: Tutoría solo si el docente tiene cargo Tutor en el aula del grupo.
  const esTutorDelGrupo = (gruposDocente.data ?? []).some(
    (grupo) => grupo.grupo_id === docenteGrupo && grupo.es_tutor,
  )
  const docenteTabs =
    pathname === '/docente/hoy'
      ? [
          { id: 'sesiones', label: 'Sesiones de hoy' },
          { id: 'pendientes', label: 'Pendientes' },
          { id: 'alertas', label: 'Alertas' },
        ]
      : esDetalleSeccion
        ? [
            { id: 'estudiantes', label: 'Estudiantes' },
            { id: 'asistencia', label: 'Asistencia' },
            { id: 'notas', label: 'Notas' },
            { id: 'resumen', label: 'Resumen' },
            ...(esTutorDelGrupo ? [{ id: 'tutoria', label: 'Tutoría' }] : []),
          ]
      : pathname === '/docente/asistencia'
        ? [
            { id: 'lista', label: 'Tomar lista' },
            { id: 'resumen', label: 'Resumen del mes' },
            { id: 'avisos', label: 'Avisos a Dirección' },
          ]
      : pathname === '/docente/planificacion'
        ? [
            { id: 'que-seneno', label: 'Qué enseño' },
            { id: 'plan-anio', label: 'Plan del año' },
            { id: 'clases', label: 'Clases' },
          ]
      : pathname === '/docente/evaluacion'
        ? []
      : pathname === '/docente/convivencia'
        ? [
            { id: 'leves', label: 'Faltas leves' },
            { id: 'reportar', label: 'Reportar caso' },
          ]
        : []

  const localTabs =
    docenteTabs.length > 0
      ? docenteTabs
      : enPortalDocente || enAulaVirtual || pathname === '/aula'
        ? []
      : pathname === '/administracion'
        ? tabs.map((tab) => ({
            id: (tab.ruta ?? '').replace(/^\//, ''),
            label: tab.nombre,
          }))
        : moduleRoot && !isTreasuryModule(moduleRoot)
          ? moduleNavigation.tabs.map((tab) => ({ id: tabId(tab), label: tab.nombre }))
          : pathname === '/anio-lectivo'
            ? anioTabs
            : []
  const gruposActiveTab = docenteTab ?? 'estudiantes'
  const localActiveTab =
    docenteTabs.length > 0
      ? pathname === '/docente/grupos'
        ? esDetalleSeccion
          ? gruposActiveTab
          : 'mis-secciones'
        : pathname === '/docente/evaluacion'
          ? docenteTabs.some((tab) => tab.id === docenteTab)
            ? docenteTab!
            : docenteTabs[0].id
        : docenteTab ?? docenteTabs[0].id
      : pathname === '/administracion'
      ? (active?.ruta ?? '').replace(/^\//, '')
      : moduleRoot && !isTreasuryModule(moduleRoot)
        ? moduleNavigation.active ? tabId(moduleNavigation.active) : ''
        : pathname === '/anio-lectivo'
            ? anioActiveTab
        : ''
  const selectLocalTab =
    docenteTabs.length > 0
      ? (id: string) => {
          setParams((prev) => {
            const next = new URLSearchParams(prev)
            next.set('docenteTab', id)
            return next
          })
        }
      : pathname === '/administracion'
      ? selectTab
      : pathname === '/anio-lectivo'
          ? (id: string) => {
              setParams((prev) => {
                const next = new URLSearchParams(prev)
                next.set('anioTab', id)
                return next
              })
            }
          : moduleNavigation.selectTab

  const submenus = esDetalleSeccion
    ? [
        {
          parentId: 'asistencia',
          tabs: SUBTABS_ASISTENCIA,
          activeId: SUBTABS_ASISTENCIA.some((tab) => tab.id === params.get('asistenciaTab'))
            ? params.get('asistenciaTab')!
            : 'lista',
          onSelect: (id: string) => {
            setParams((prev) => {
              const next = new URLSearchParams(prev)
              next.set('asistenciaTab', id)
              return next
            })
          },
        },
      ]
    : []

  const toggleSidebar = () => {
    const next = !sidebarCollapsed
    setSidebarCollapsed(next)
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? '1' : '0')
  }
  const contentSurfaceClass = enAulaVirtual
    ? 'mt-2 min-h-[calc(100vh-5rem)] w-full bg-white'
    : 'mx-auto mt-2 min-h-[calc(100vh-5rem)] w-full rounded-3xl bg-white px-4 pt-8 pb-4 shadow-[0_4px_16px_rgba(0,0,0,.06)] lg:px-12 lg:pb-4'

  const pageNavigation = {
    tabs: localTabs,
    activeId: localActiveTab,
    onSelect: selectLocalTab,
    submenus,
  }

  return (
    <PageBackContext.Provider value={pageBackValue}>
      <div className="min-h-screen">
      <Navbar
        onMenuClick={() => setSidebarOpen(true)}
        breadcrumbs={breadcrumbs}
        back={pageBack}
        sidebarCollapsed={sidebarCollapsed}
        workspaceSwitch={
          availableWorkspaces[otherWorkspace]
            ? {
                label: workspace === 'intranet' ? 'Ir a Aula virtual' : 'Ir a Intranet',
                to: pathInWorkspace(otherWorkspace, '/'),
              }
            : null
        }
      />
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
        workspace={workspace}
      />

      <main
        className={`px-2 pt-16 pb-2 transition-[padding-left] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-60'
        }`}
      >
        <div className={contentSurfaceClass}>
          <PageNavigationProvider value={pageNavigation}>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </PageNavigationProvider>
        </div>
      </main>
      </div>
    </PageBackContext.Provider>
  )
}
