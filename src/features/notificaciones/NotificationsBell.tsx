import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, Check } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Spinner } from '@/components/ui/Spinner'
import { formatDateTime } from '@/lib/format'
import { findMenuByRuta, useAuthStore } from '@/stores/auth'
import { notificacionesApi } from '@/features/shared/api'

interface NotificationsBellProps {
  inline?: boolean
  onClose?: () => void
}

export function NotificationsBell({ inline = false, onClose }: NotificationsBellProps) {
  const menus = useAuthStore((state) => state.menus)
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const allowed = findMenuByRuta(menus, '/notificacion')?.permisos.ver ?? false

  const noLeidasQuery = useQuery({
    queryKey: ['notificaciones', 'no-leidas'],
    queryFn: () => notificacionesApi.noLeidas(),
    enabled: allowed,
    refetchInterval: 60_000,
  })

  const recientesQuery = useQuery({
    queryKey: ['notificaciones', 'mis', 'recientes'],
    queryFn: () => notificacionesApi.misNotificaciones({ perPage: 8 }),
    enabled: allowed && open,
  })

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['notificaciones'] })
  }
  const close = () => {
    setOpen(false)
    onClose?.()
  }

  const marcarLeida = useMutation({
    mutationFn: (id: number) => notificacionesApi.marcarLeida(id),
    onSuccess: invalidate,
  })

  const marcarTodas = useMutation({
    mutationFn: () => notificacionesApi.marcarTodasLeidas(),
    onSuccess: invalidate,
  })

  if (!allowed) return null

  const count = noLeidasQuery.data?.length ?? 0

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={count > 0 ? `Notificaciones (${count} sin leer)` : 'Notificaciones'}
        className={
          inline
            ? 'group relative flex min-h-8 w-full items-center gap-2 rounded-lg px-2 text-sm text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900'
            : 'group relative flex size-10 items-center justify-center text-gray-700'
        }
      >
        <span
          className={
            inline
              ? 'flex size-8 items-center justify-center'
              : 'flex size-10 items-center justify-center rounded-full transition-colors group-hover:bg-gray-100'
          }
        >
          <Bell size={inline ? 16 : 20} />
        </span>
        {inline && <span>Notificaciones</span>}
        {count > 0 && (
          <span
            className={`absolute ${inline ? 'top-1 right-2' : 'top-0 right-0'} flex size-4 items-center justify-center rounded-full bg-gray-900 text-[12px] font-semibold leading-none text-white`}
          >
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Cerrar notificaciones"
            className="fixed inset-0 z-40 cursor-default"
            onClick={close}
          />
          <div
            className={`absolute z-50 w-80 overflow-hidden rounded-sm border border-gray-100 bg-white shadow-[0_4px_16px_rgba(0,0,0,.06)] ${
              inline ? 'top-0 right-full mr-2' : 'right-0 mt-4'
            }`}
          >
            <div className="flex items-center justify-between px-4 py-2">
              <p className="text-sm font-semibold text-gray-900">Notificaciones</p>
              {count > 0 && (
                <button
                  type="button"
                  onClick={() => marcarTodas.mutate()}
                  disabled={marcarTodas.isPending}
                  className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
                >
                  <Check size={16} />
                  Marcar todas
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {recientesQuery.isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Spinner />
                </div>
              ) : recientesQuery.isError ? (
                <p className="px-4 py-6 text-center text-sm text-gray-600">
                  No se pudieron cargar las notificaciones.
                </p>
              ) : (recientesQuery.data?.data.length ?? 0) === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-gray-600">No tienes notificaciones.</p>
              ) : (
                recientesQuery.data?.data.map((notificacion) => (
                  <button
                    key={notificacion.id}
                    type="button"
                    onClick={() => {
                      if (!notificacion.leida) marcarLeida.mutate(notificacion.id)
                    }}
                    className={`flex w-full flex-col gap-1 px-4 py-2 text-left transition-colors hover:bg-gray-50 ${
                      notificacion.leida ? '' : 'bg-gray-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {!notificacion.leida && (
                        <span
                          className="size-1.5 shrink-0 rounded-full bg-gray-900"
                        />
                      )}
                      <span className="text-sm font-medium text-gray-900">{notificacion.titulo}</span>
                    </span>
                    {notificacion.mensaje && (
                      <span className="line-clamp-2 text-xs text-gray-600">{notificacion.mensaje}</span>
                    )}
                    <span className="text-xs text-gray-600">{formatDateTime(notificacion.fecha_creacion)}</span>
                  </button>
                ))
              )}
            </div>

            <Link
              to="/notificacion"
              onClick={close}
              className="block px-4 py-2 text-center text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900"
            >
              Ver todas
            </Link>
          </div>
        </>
      )}
    </div>
  )
}

