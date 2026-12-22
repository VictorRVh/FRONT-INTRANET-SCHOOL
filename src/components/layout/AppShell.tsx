import { Suspense, useState } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PageLoader } from '@/components/ui/PageLoader'
import { docenteApi } from '@/features/shared/api'
import { useAdminNavigation } from '@/features/administracion/useAdminNavigation'
import { useAulaNavigation } from '@/features/aula/useAulaNavigation'
import { useModuleNavigation } from '@/features/navigation/useModuleNavigation'
import { useBreadcrumbs } from '@/features/navigation/useBreadcrumbs'
import { isTreasuryModule, rootFromPath, tabId } from '@/features/navigation/modulos'
import { FILTROS_SECCIONES_DOCENTE } from '@/features/docente-portal/navigation'
import { PageNavigationProvider } from '@/components/ui/PageNavigationContext'
import { PageNavigationMenu } from '@/components/ui/PageNavigationMenu'
import { useAuthStore } from '@/stores/auth'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

const SIDEBAR_COLLAPSED_KEY = 'cramer_sidebar_collapsed'
const SUBTABS_ASISTENCIA = [
  { id: 'lista', label: 'Tomar lista' },
  { id: 'resumen', label: 'Resumen del mes' },
  { id: 'avisos', label: 'Avisos a Dirección' },
]
const SUBTABS_NOTAS = [
  { id: 'registro', label: 'Notas internas' },
  { id: 'niveles', label: 'Notas por competencia' },
  { id: 'informe', label: 'Informe del periodo' },
]

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1',
  )
  const breadcrumbs = useBreadcrumbs()
  const { pathname } = useLocation()
  const [params, setParams] = useSearchParams()
  const { tabs, active, selectTab } = useAdminNavigation()
  const menus = useAuthStore((state) => state.menus)
  const moduleRoot = rootFromPath(menus, pathname)
  const moduleNavigation = useModuleNavigation(moduleRoot)
  const aulaNavigation = useAulaNavigation(pathname === '/aula')
  const anioTabs = [
    { id: 'anios', label: 'Años' },
    { id: 'calendarizacion', label: 'Calendarización' },
    { id: 'horario', label: 'Horario' },
  ]
  const anioActiveTab = params.get('anioTab') ?? 'anios'

  // La navegación local del portal docente vive en el menú lateral compartido.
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
    enAulaVirtual
      ? [
          { id: 'tareas', label: 'Tareas' },
          { id: 'materiales', label: 'Materiales' },
          { id: 'unidades', label: 'Unidades' },
          { id: 'reuniones', label: 'Reuniones' },
        ]
      : pathname === '/docente/hoy'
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
      : pathname === '/docente/grupos'
        ? [{ id: 'mis-secciones', label: 'Mis Secciones' }]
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
            { id: 'unidades', label: 'Unidades' },
            { id: 'clases', label: 'Clases' },
          ]
      : pathname === '/docente/evaluacion'
        ? [
            { id: 'registro', label: 'Notas internas' },
            { id: 'niveles', label: 'Notas por competencia' },
            { id: 'informe', label: 'Informe del periodo' },
          ]
      : pathname === '/docente/convivencia'
        ? [
            { id: 'leves', label: 'Faltas leves' },
            { id: 'reportar', label: 'Reportar caso' },
          ]
        : []

  const localTabs =
    docenteTabs.length > 0
      ? docenteTabs
      : pathname === '/administracion'
      ? tabs.map((tab) => ({
          id: (tab.ruta ?? '').replace(/^\//, ''),
          label: tab.nombre,
        }))
      : moduleRoot && !isTreasuryModule(moduleRoot)
        ? moduleNavigation.tabs.map((tab) => ({ id: tabId(tab), label: tab.nombre }))
        : pathname === '/aula'
          ? aulaNavigation.tabs
          : pathname === '/anio-lectivo'
            ? anioTabs
        : []
  const usarNavegacionEnEncabezado = pathname === '/docente/hoy'
  const mostrarNavegacionLateral = localTabs.length > 0 && !usarNavegacionEnEncabezado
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
        : pathname === '/aula'
          ? aulaNavigation.activeId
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
      : pathname === '/aula'
        ? aulaNavigation.selectTab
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
        {
            parentId: 'notas',
            tabs: SUBTABS_NOTAS,
            activeId: SUBTABS_NOTAS.some((tab) => tab.id === params.get('evaluacionTab'))
              ? params.get('evaluacionTab')!
              : 'registro',
            onSelect: (id: string) => {
              setParams((prev) => {
                const next = new URLSearchParams(prev)
                next.set('evaluacionTab', id)
                return next
              })
            },
          },
      ]
    : pathname === '/docente/grupos'
      ? [
          {
            parentId: 'mis-secciones',
            tabs: FILTROS_SECCIONES_DOCENTE,
            activeId: FILTROS_SECCIONES_DOCENTE.some(
              (tab) => tab.id === params.get('seccionesTab'),
            )
              ? params.get('seccionesTab')!
              : 'primaria',
            onSelect: (id: string) => {
              setParams((prev) => {
                const next = new URLSearchParams(prev)
                next.set('seccionesTab', id)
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

  const pageNavigation = {
    tabs: localTabs,
    activeId: localActiveTab,
    onSelect: selectLocalTab,
    placement: usarNavegacionEnEncabezado ? ('header' as const) : ('aside' as const),
    submenus,
  }
  const panelTopPadding =
    pathname === '/docente/grupos' && !esDetalleSeccion ? 'pt-4 lg:pt-4' : 'pt-8 lg:pt-8'

  return (
    <div className="min-h-screen">
      <Navbar
        onMenuClick={() => setSidebarOpen(true)}
        breadcrumbs={breadcrumbs}
        sidebarCollapsed={sidebarCollapsed}
      />
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
      />

      <main
        className={`px-2 pt-16 pb-2 transition-[padding-left] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-60'
        }`}
      >
        <div
          className={`mx-auto mt-2 min-h-[calc(100vh-5rem)] w-full rounded-3xl bg-white px-4 pb-4 shadow-[0_4px_16px_rgba(0,0,0,.06)] ${panelTopPadding} ${
            mostrarNavegacionLateral ? 'lg:px-6' : 'lg:px-12'
          } lg:pb-4`}
        >
          <PageNavigationProvider value={pageNavigation}>
            <Suspense fallback={<PageLoader />}>
              {mostrarNavegacionLateral ? (
                <div className="lg:grid lg:grid-cols-12 lg:gap-6 xl:grid-cols-5">
                  <div className="min-w-0 lg:col-span-9 xl:col-span-4">
                    <Outlet />
                  </div>
                  <aside className="hidden min-w-0 lg:col-span-3 lg:block xl:col-span-1">
                    <div className="sticky top-20">
                      <PageNavigationMenu orientation="vertical" />
                    </div>
                  </aside>
                </div>
              ) : (
                <Outlet />
              )}
            </Suspense>
          </PageNavigationProvider>
        </div>
      </main>
    </div>
  )
}
