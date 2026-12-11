import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, Check } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Spinner } from '@/components/ui/Spinner'
import { formatDateTime } from '@/lib/format'
import { findMenuByRuta, useAuthStore } from '@/stores/auth'
import { notificacionesApi } from './api'

export function NotificationsBell() {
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
        className="group relative flex size-11 items-center justify-center text-zinc-700"
      >
        <span
          className="flex size-11 items-center justify-center transition-colors group-hover:bg-zinc-100"
          style={{ borderRadius: '9999px' }}
        >
          <Bell size={20} />
        </span>
        {count > 0 && (
          <span
            className="absolute top-0 right-0 flex size-4 items-center justify-center bg-zinc-900 text-[10px] font-semibold leading-none text-white"
            style={{ borderRadius: '9999px' }}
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
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-50 mt-4 w-80 overflow-hidden rounded-2xl border border-black/5 bg-white">
            <div className="flex items-center justify-between border-b border-black/5 px-4 py-3">
              <p className="text-sm font-semibold text-zinc-900">Notificaciones</p>
              {count > 0 && (
                <button
                  type="button"
                  onClick={() => marcarTodas.mutate()}
                  disabled={marcarTodas.isPending}
                  className="flex items-center gap-1.5 rounded-none px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50"
                >
                  <Check size={13} />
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
                <p className="px-4 py-6 text-center text-sm text-zinc-500">
                  No se pudieron cargar las notificaciones.
                </p>
              ) : (recientesQuery.data?.data.length ?? 0) === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-zinc-500">No tienes notificaciones.</p>
              ) : (
                recientesQuery.data?.data.map((notificacion) => (
                  <button
                    key={notificacion.id}
                    type="button"
                    onClick={() => {
                      if (!notificacion.leida) marcarLeida.mutate(notificacion.id)
                    }}
                    className={`flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-zinc-50 ${
                      notificacion.leida ? '' : 'bg-zinc-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {!notificacion.leida && (
                        <span
                          className="size-1.5 shrink-0 bg-zinc-900"
                          style={{ borderRadius: '9999px' }}
                        />
                      )}
                      <span className="text-sm font-medium text-zinc-900">{notificacion.titulo}</span>
                    </span>
                    {notificacion.mensaje && (
                      <span className="line-clamp-2 text-xs text-zinc-500">{notificacion.mensaje}</span>
                    )}
                    <span className="text-xs text-zinc-400">{formatDateTime(notificacion.fecha_creacion)}</span>
                  </button>
                ))
              )}
            </div>

            <Link
              to="/notificacion"
              onClick={() => setOpen(false)}
              className="block border-t border-black/5 px-4 py-3 text-center text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
            >
              Ver todas
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
