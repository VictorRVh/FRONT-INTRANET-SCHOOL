import { List } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs'
import { EliminarCambioCuentaPruebas } from './EliminarCambioCuentaPruebas'
import { ProfileMenu } from './ProfileMenu'

interface NavbarProps {
  onMenuClick: () => void
  breadcrumbs: BreadcrumbItem[]
  sidebarCollapsed: boolean
  workspaceSwitch: { label: string; to: string } | null
}

export function Navbar({
  onMenuClick,
  breadcrumbs,
  sidebarCollapsed,
  workspaceSwitch,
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
        <div className="min-w-0 flex-1">
          <Breadcrumbs items={breadcrumbs} />
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {workspaceSwitch && (
            <Link
              to={workspaceSwitch.to}
              className="min-h-10 px-2 py-3 text-xs font-medium text-gray-700 transition-colors hover:text-gray-900"
            >
              {workspaceSwitch.label}
            </Link>
          )}
          {import.meta.env.DEV && <EliminarCambioCuentaPruebas />}
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
