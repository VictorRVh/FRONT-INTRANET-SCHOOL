import { SignOut, User } from '@phosphor-icons/react'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'

export function ProfileMenu() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const usuario = useAuthStore((state) => state.usuario)
  const clearSession = useAuthStore((state) => state.clearSession)

  if (!usuario) return null

  const iniciales = `${usuario.nombres?.charAt(0) ?? ''}${usuario.apellidos?.charAt(0) ?? ''}`.toUpperCase()

  function handleLogout() {
    clearSession()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  function handleProfile() {
    setOpen(false)
    navigate('/perfil')
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex min-h-9 items-center gap-2 rounded-xl pr-2 pl-0 transition-colors hover:bg-zinc-100"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-medium text-white">
          {iniciales}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-xs font-medium text-zinc-900">
            {usuario.nombres} {usuario.apellidos}
          </span>
          <span className="block text-[10px] text-zinc-500">{usuario.rol?.nombre ?? 'Sin rol'}</span>
        </span>
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Cerrar menú de perfil"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="absolute right-0 z-50 mt-2 w-60 rounded-sm border border-zinc-200 bg-white p-1 shadow-[0_4px_16px_rgba(0,0,0,.06)]"
          >
            <div className="px-2 py-2">
              <p className="text-xs font-medium text-zinc-900">
                {usuario.nombres} {usuario.apellidos}
              </p>
              <p className="truncate text-[10px] text-zinc-500">
                {usuario.email ?? usuario.dni ?? 'Sin correo'}
              </p>
              <p className="mt-0.5 text-[10px] text-zinc-400">{usuario.rol?.nombre ?? 'Sin rol'}</p>
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={handleProfile}
              className="mt-1 flex min-h-9 w-full items-center gap-2 rounded-lg px-2 text-xs text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              <User size={15} />
              Mi perfil
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="mt-0.5 flex min-h-9 w-full items-center gap-2 rounded-lg px-2 text-xs text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              <SignOut size={15} />
              Cerrar sesión
            </button>
          </div>
        </>
      )}
    </div>
  )
}
