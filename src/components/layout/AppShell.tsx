import { useState } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { useAdminNavigation } from '@/features/administracion/useAdminNavigation'
import { useAulaNavigation } from '@/features/aula/useAulaNavigation'
import { useModuleNavigation } from '@/features/navigation/useModuleNavigation'
import { useBreadcrumbs } from '@/features/navigation/useBreadcrumbs'
import { rootFromPath, tabId } from '@/features/navigation/modulos'
import { useAuthStore } from '@/stores/auth'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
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
  ]
  const anioActiveTab = params.get('anioTab') ?? 'anios'

  const headerTabs =
    pathname === '/administracion'
      ? tabs.map((tab) => ({
          id: (tab.ruta ?? '').replace(/^\//, ''),
          label: tab.nombre,
        }))
      : moduleRoot
        ? moduleNavigation.tabs.map((tab) => ({ id: tabId(tab), label: tab.nombre }))
        : pathname === '/aula'
          ? aulaNavigation.tabs
          : pathname === '/anio-lectivo'
            ? anioTabs
        : []
  const headerActiveTab =
    pathname === '/administracion'
      ? (active?.ruta ?? '').replace(/^\//, '')
      : moduleRoot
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

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        onMenuClick={() => setSidebarOpen(true)}
        breadcrumbs={breadcrumbs}
        tabs={headerTabs}
        activeTab={headerActiveTab}
        onTabSelect={selectHeaderTab}
      />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="lg:pl-64" style={{ paddingTop: '3.5rem' }}>
        <div className="mx-auto w-full max-w-[1600px] px-4 pt-8 pb-4 lg:px-10 lg:pt-8 lg:pb-4">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
