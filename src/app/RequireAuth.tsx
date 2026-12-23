import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '@/components/ui/Spinner'
import { ChangePasswordGate } from '@/features/auth/ChangePasswordGate'
import { fetchMe } from '@/features/shared/api'
import { useAuthStore } from '@/stores/auth'

function CenteredStatus({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">{children}</div>
  )
}

export function RequireAuth() {
  const location = useLocation()
  const token = useAuthStore((state) => state.token)
  const usuario = useAuthStore((state) => state.usuario)
  const setSession = useAuthStore((state) => state.setSession)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    enabled: Boolean(token) && !usuario,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (data) setSession(data)
  }, [data, setSession])

  if (!token) return <Navigate to="/login" replace state={{ from: location }} />

  if (isLoading) {
    return (
      <CenteredStatus>
        <Spinner />
      </CenteredStatus>
    )
  }

  if (isError) {
    return (
      <CenteredStatus>
        <div className="flex flex-col items-center gap-4">
          <p className="text-sm text-gray-600">No se pudo cargar la sesión.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700"
          >
            Reintentar
          </button>
        </div>
      </CenteredStatus>
    )
  }

  if (!usuario) {
    return (
      <CenteredStatus>
        <Spinner />
      </CenteredStatus>
    )
  }

  if (usuario.must_change_password) {
    return <ChangePasswordGate />
  }

  return <Outlet />
}

