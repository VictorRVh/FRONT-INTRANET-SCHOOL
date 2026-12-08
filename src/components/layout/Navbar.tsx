import { List } from '@phosphor-icons/react'
import { NotificationsBell } from '@/features/notificaciones/NotificationsBell'
import { ProfileMenu } from './ProfileMenu'

interface NavbarProps {
  onMenuClick: () => void
}

export function Navbar({ onMenuClick }: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 h-14 border-b border-zinc-200 bg-white">
      <div className="flex h-14 items-center gap-2 px-3 lg:px-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menú"
          className="flex size-9 items-center justify-center rounded-none text-zinc-700 transition-colors hover:bg-zinc-100 lg:hidden"
        >
          <List size={20} />
        </button>
        <span className="text-xs font-bold tracking-[0.2em] text-zinc-900 uppercase">CRAMER</span>
        <div className="ml-auto flex items-center gap-1">
          <NotificationsBell />
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
