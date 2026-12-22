import { Suspense, useState } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { PageLoader } from '@/components/ui/PageLoader'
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

  const headerTabs =
    pathname === '/administracion'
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
    pathname === '/administracion'
      ? (active?.ruta ?? '').replace(/^\//, '')
      : moduleRoot && !isTreasuryModule(moduleRoot)
        ? moduleNavigation.active ? tabId(moduleNavigation.active) : ''
        : pathname === '/aula'
          ? aulaNavigation.activeId
          : pathname === '/anio-lectivo'
            ? anioActiveTab
        : ''
  const selectHeaderTab =
    pathname === '/administracion'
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
