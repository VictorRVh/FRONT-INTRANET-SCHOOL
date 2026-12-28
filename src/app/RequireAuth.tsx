import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageLoader } from '@/components/ui/PageLoader'
import { ChangePasswordGate } from '@/features/auth/ChangePasswordGate'
import { ErrorState } from '@/features/errors/ErrorState'
import { httpErrorKind } from '@/features/errors/errorCatalog'
import { fetchMe } from '@/features/shared/api'
import { useAuthStore } from '@/stores/auth'

export function RequireAuth() {
  const location = useLocation()
  const token = useAuthStore((state) => state.token)
  const usuario = useAuthStore((state) => state.usuario)
  const setSession = useAuthStore((state) => state.setSession)

  const { data, error, isLoading, isError, refetch } = useQuery({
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
    return <PageLoader label="Cargando sesión…" />
  }

  if (isError) {
    const kind = httpErrorKind(error)
    return (
      <div className="min-h-screen bg-gray-25">
        <ErrorState
          kind={kind}
          onAction={kind === 'unauthorized' ? undefined : () => void refetch()}
          actionLabel={kind === 'unauthorized' ? 'Iniciar sesión' : 'Reintentar'}
        />
      </div>
    )
  }

  if (!usuario) {
    return <PageLoader label="Cargando sesión…" />
  }

  if (usuario.must_change_password) {
    return <ChangePasswordGate />
  }

  return <Outlet />
}

