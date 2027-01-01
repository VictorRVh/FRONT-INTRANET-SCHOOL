import { SignOut, User } from '@phosphor-icons/react'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { NotificationsBell } from '@/features/notificaciones/NotificationsBell'
import { useAuthStore } from '@/stores/auth'
import { assetUrl } from '@/lib/http'

export function ProfileMenu() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const usuario = useAuthStore((state) => state.usuario)
  const clearSession = useAuthStore((state) => state.clearSession)

  if (!usuario) return null

  const iniciales = `${usuario.nombres?.charAt(0) ?? ''}${usuario.apellidos?.charAt(0) ?? ''}`.toUpperCase()

  function handleLogout() {
    clearSession()
    queryClient.clear()
    const workspace = location.pathname.startsWith('/aula-virtual')
      ? 'aula-virtual'
      : 'intranet'
    navigate(`/login?workspace=${workspace}`, { replace: true })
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
        className="flex min-h-8 items-center gap-2 rounded-xl pr-2 pl-0 transition-colors hover:bg-gray-100"
      >
        {usuario.avatar_url ? (
          <img
            src={assetUrl(usuario.avatar_url)}
            alt=""
            className="size-8 rounded-full object-cover"
          />
        ) : (
          <span className="flex size-8 items-center justify-center rounded-full bg-gray-900 text-[12px] font-medium text-white">
            {iniciales}
          </span>
        )}
        <span className="hidden text-left sm:block">
          <span className="block text-xs font-medium text-gray-900">
            {usuario.nombres} {usuario.apellidos}
          </span>
          <span className="block text-[12px] text-gray-600">{usuario.rol?.nombre ?? 'Sin rol'}</span>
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
            className="absolute right-0 z-50 mt-2 w-60 rounded-sm border border-gray-200 bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,.06)]"
          >
            <div className="flex items-center gap-2 px-2 py-2">
              {usuario.avatar_url ? (
                <img
                  src={assetUrl(usuario.avatar_url)}
                  alt=""
                  className="size-10 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-medium text-white">
                  {iniciales || '?'}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-900">
                  {usuario.nombres} {usuario.apellidos}
                </p>
                <p className="truncate text-[12px] text-gray-600">
                  {usuario.email ?? usuario.dni ?? 'Sin correo'}
                </p>
                <p className="mt-0.5 text-[12px] text-gray-600">{usuario.rol?.nombre ?? 'Sin rol'}</p>
              </div>
            </div>
            <div className="mt-2">
              <NotificationsBell inline onClose={() => setOpen(false)} />
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={handleProfile}
              className="mt-2 flex min-h-8 w-full items-center gap-2 rounded-lg px-2 text-xs text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              <User size={16} />
              Mi perfil
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex min-h-8 w-full items-center gap-2 rounded-lg px-2 text-xs text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              <SignOut size={16} />
              Cerrar sesión
            </button>
          </div>
        </>
      )}
    </div>
  )
}
