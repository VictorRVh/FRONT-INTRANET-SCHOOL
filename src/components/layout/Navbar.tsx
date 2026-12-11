import { List } from '@phosphor-icons/react'
import { NotificationsBell } from '@/features/notificaciones/NotificationsBell'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs'
import { TabNavigation } from '@/components/ui/TabNavigation'
import { ProfileMenu } from './ProfileMenu'

interface NavbarProps {
  onMenuClick: () => void
  breadcrumbs: BreadcrumbItem[]
  tabs?: Array<{ id: string; label: string }>
  activeTab?: string
  onTabSelect?: (id: string) => void
}

export function Navbar({
  onMenuClick,
  breadcrumbs,
  tabs = [],
  activeTab = '',
  onTabSelect,
}: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 h-14 bg-white lg:left-64">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-4 lg:px-10">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menú"
          className="flex size-10 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 lg:hidden"
        >
          <List size={20} />
        </button>
        <div className="hidden min-w-0 flex-1 pr-80 md:block">
          <Breadcrumbs items={breadcrumbs} />
        </div>
        {tabs.length > 0 && onTabSelect && (
          <div className="absolute left-1/2 hidden max-w-[48vw] -translate-x-1/2 lg:block">
            <TabNavigation
              compact
              label="Submenús de Administración"
              items={tabs}
              activeId={activeTab}
              onSelect={onTabSelect}
            />
          </div>
        )}
        <div className="ml-auto flex items-center gap-1">
          <NotificationsBell />
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
