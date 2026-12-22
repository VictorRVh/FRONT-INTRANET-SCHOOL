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
import { useAuthStore } from '@/stores/auth'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

const SIDEBAR_COLLAPSED_KEY = 'cramer_sidebar_collapsed'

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

  // Portal docente: las pestañas de cada sección viven en el Navbar, como los
  // demás submenús (precedente: /anio-lectivo). La página lee `docenteTab`.
  const docenteTab = params.get('docenteTab')
  const enPortalDocente = pathname.startsWith('/docente')
  const enAulaVirtual = pathname === '/docente/aula-virtual' || pathname === '/estudiante/aula-virtual'
  const gruposDocente = useQuery({
    queryKey: ['docente', 'grupos'],
    queryFn: docenteApi.grupos,
    enabled: enPortalDocente && !enAulaVirtual,
  })
  const docenteGrupo = Number(params.get('grupo')) || 0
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
      : pathname === '/docente/grupos' && docenteGrupo > 0
        ? [
            { id: 'estudiantes', label: 'Estudiantes' },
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
            { id: 'unidades', label: 'Unidades' },
            { id: 'clases', label: 'Clases' },
          ]
      : pathname === '/docente/evaluacion'
        ? [
            { id: 'internas', label: 'Notas internas' },
            { id: 'competencias', label: 'Notas por competencia' },
            { id: 'informe', label: 'Informe del periodo' },
          ]
      : pathname === '/docente/convivencia'
        ? [
            { id: 'leves', label: 'Faltas leves' },
            { id: 'reportar', label: 'Reportar caso' },
          ]
        : []

  const headerTabs =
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
  const headerActiveTab =
    docenteTabs.length > 0
      ? (docenteTab ?? docenteTabs[0].id)
      : pathname === '/administracion'
      ? (active?.ruta ?? '').replace(/^\//, '')
      : moduleRoot && !isTreasuryModule(moduleRoot)
        ? moduleNavigation.active ? tabId(moduleNavigation.active) : ''
        : pathname === '/aula'
          ? aulaNavigation.activeId
          : pathname === '/anio-lectivo'
            ? anioActiveTab
        : ''
  const selectHeaderTab =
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

  const toggleSidebar = () => {
    const next = !sidebarCollapsed
    setSidebarCollapsed(next)
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? '1' : '0')
  }

  return (
    <div className="min-h-screen">
      <Navbar
        onMenuClick={() => setSidebarOpen(true)}
        breadcrumbs={breadcrumbs}
        tabs={headerTabs}
        activeTab={headerActiveTab}
        onTabSelect={selectHeaderTab}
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
        <div className="mx-auto mt-2 min-h-[calc(100vh-5rem)] w-full rounded-3xl bg-white px-4 pt-8 pb-4 shadow-[0_4px_16px_rgba(0,0,0,.06)] lg:px-12 lg:pt-8 lg:pb-4">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
