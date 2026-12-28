import axios from 'axios'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { apiErrorMessage, retryAfterSeconds } from '@/lib/http'
import { useAuthStore } from '@/stores/auth'
import { login } from '@/features/shared/api'
import {
  workspaceForContentPath,
} from '@/features/navigation/workspaces'
import type { WorkspaceId } from '@/features/navigation/workspaces'

interface LoginLocationState {
  from?: {
    pathname?: string
    search?: string
    hash?: string
  }
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const token = useAuthStore((state) => state.token)
  const setToken = useAuthStore((state) => state.setToken)

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const requestedWorkspace = searchParams.get('workspace')
  const from = (location.state as LoginLocationState | null)?.from
  const workspace: WorkspaceId | null =
    requestedWorkspace === 'intranet' || requestedWorkspace === 'aula-virtual'
      ? requestedWorkspace
      : from?.pathname
        ? workspaceForContentPath(from.pathname)
        : null

  if (token) return <Navigate to="/" replace />
  if (!workspace) return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { token: received } = await login(identifier.trim(), password)
      setToken(received)
      const destination =
        from?.pathname?.startsWith('/') && !from.pathname.startsWith('//')
          ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
          : `/${workspace}`
      navigate(destination, { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err) && !err.response) {
        setError('Error de conexión. Verifica que el servidor esté activo.')
      } else {
        const seconds = retryAfterSeconds(err)
        setError(
          seconds !== null
            ? `Demasiados intentos. Reintenta en ${seconds}s.`
            : apiErrorMessage(err),
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4">
      <Card className="w-full max-w-sm p-8">
        <div className="mb-8">
          <p className="text-sm font-semibold tracking-widest text-gray-900">CRAMER</p>
          <h1 className="mt-6 text-2xl font-semibold text-gray-900">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-gray-600">
            {workspace === 'intranet' ? 'Intranet' : 'Aula virtual'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Correo"
            inputKind="text"
            type="text"
            autoComplete="username"
            required
            placeholder="correo@institucion.pe"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            maxLength={150}
          />
          <Input
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={error || undefined}
          />

          <Button
            type="submit"
            loading={loading}
            className="mt-2 w-full"
          >
            Ingresar
          </Button>
        </form>
        <Link
          to="/"
          className="mt-4 block text-center text-sm text-gray-600 hover:text-gray-900"
        >
          Cambiar espacio
        </Link>
      </Card>
    </main>
  )
}

