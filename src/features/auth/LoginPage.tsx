import axios from 'axios'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { apiErrorMessage, retryAfterSeconds } from '@/lib/http'
import { useAuthStore } from '@/stores/auth'
import { login } from '@/features/shared/api'

export function LoginPage() {
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const setToken = useAuthStore((state) => state.setToken)

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (token) return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { token: received } = await login(identifier.trim(), password)
      setToken(received)
      navigate('/', { replace: true })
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
          <p className="mt-1 text-sm text-gray-600">Accede con tu correo o DNI.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Correo o DNI"
            type="text"
            autoComplete="username"
            required
            placeholder="correo@institucion.pe o 12345678"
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

          <Button type="submit" loading={loading} className="mt-2 w-full">
            Ingresar
          </Button>
        </form>
      </Card>
    </main>
  )
}

