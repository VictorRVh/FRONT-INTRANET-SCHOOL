import { List } from '@phosphor-icons/react'
import { NotificationsBell } from '@/features/notificaciones/NotificationsBell'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { EliminarCambioCuentaPruebas } from './EliminarCambioCuentaPruebas'
import { ProfileMenu } from './ProfileMenu'

interface NavbarProps {
  onMenuClick: () => void
  breadcrumbs: BreadcrumbItem[]
  tabs?: Array<{ id: string; label: string }>
  activeTab?: string
  onTabSelect?: (id: string) => void
  sidebarCollapsed: boolean
}

export function Navbar({
  onMenuClick,
  breadcrumbs,
  tabs = [],
  activeTab = '',
  onTabSelect,
  sidebarCollapsed,
}: NavbarProps) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 h-16 bg-gray-75 px-2 print:bg-transparent transition-[left] duration-200 ease-out ${
        sidebarCollapsed ? 'lg:left-18' : 'lg:left-58'
      }`}
    >
      <div className="mx-auto mt-2 flex h-14 w-full items-center gap-4 rounded-3xl bg-white px-4 shadow-[0_4px_16px_rgba(0,0,0,.06)] lg:px-12">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menú"
          className="flex size-10 items-center justify-center rounded-full text-gray-700 transition-colors hover:bg-gray-100 lg:hidden"
        >
          <List size={20} />
        </button>
        <div className="hidden min-w-0 flex-1 pr-80 md:block">
          <Breadcrumbs items={breadcrumbs} />
        </div>
        {tabs.length > 0 && onTabSelect && (
          <div className="absolute left-1/2 hidden w-1/2 max-w-3xl -translate-x-1/2 lg:block">
            <TabNavigation
              compact
              label="Secciones de la vista"
              items={tabs}
              activeId={activeTab}
              onSelect={onTabSelect}
            />
          </div>
        )}
        <div className="ml-auto flex items-center gap-2">
          {import.meta.env.DEV && <EliminarCambioCuentaPruebas />}
          <NotificationsBell />
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
