import { List } from '@phosphor-icons/react'
import { NotificationsBell } from '@/features/notificaciones/NotificationsBell'
import { ProfileMenu } from './ProfileMenu'

interface NavbarProps {
  onMenuClick: () => void
}

export function Navbar({ onMenuClick }: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 h-14 border-b border-line-soft bg-white">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-4 lg:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menú"
          className="flex size-10 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 lg:hidden"
        >
          <List size={20} />
        </button>
        <span className="text-sm font-bold tracking-[0.18em] text-zinc-900">CRAMER</span>
        <div className="ml-auto flex items-center gap-1">
          <NotificationsBell />
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
