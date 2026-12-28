import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { apiErrorMessage, http, TOKEN_KEY } from '@/lib/http'
import type { Envelope } from '@/lib/types'
import { useAuthStore } from '@/stores/auth'
import { fetchMe } from '@/features/shared/api'

interface RolPrueba {
  nombre: string
  slug: string
  disponible: boolean
}

export function EliminarCambioCuentaPruebas() {
  const queryClient = useQueryClient()
  const usuario = useAuthStore((state) => state.usuario)
  const token = useAuthStore((state) => state.token)
  const setToken = useAuthStore((state) => state.setToken)
  const setSession = useAuthStore((state) => state.setSession)
  const clearSession = useAuthStore((state) => state.clearSession)
  const [changing, setChanging] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    sessionStorage.removeItem('cramer_pruebas_super_admin')
    sessionStorage.removeItem('cramer_pruebas_sesion')

    function syncSession(event: StorageEvent) {
      if (event.key === TOKEN_KEY) window.location.reload()
    }

    window.addEventListener('storage', syncSession)
    return () => window.removeEventListener('storage', syncSession)
  }, [])

  const roles = useQuery({
    queryKey: ['roles-prueba'],
    enabled: Boolean(token),
    retry: false,
    queryFn: async ({ signal }) => {
      const { data } = await http.post<Envelope<RolPrueba[]>>(
        '/dev/cambio-rol/list',
        {},
        { signal },
      )
      return data.data
    },
  })

  if (!usuario?.rol) return null

  async function cambiarRol(slug: string) {
    if (slug === usuario?.rol?.slug) return
    setChanging(true)
    setError('')
    try {
      const { data } = await http.post<Envelope<{ token: string }>>(
        '/dev/cambio-rol/cambiar',
        { rol: slug },
      )
      if (!data.data.token) {
        setChanging(false)
        setError('No se recibió una sesión nueva.')
        return
      }
      queryClient.clear()
      clearSession()
      setToken(data.data.token)
      const usuarioNuevo = await fetchMe()
      setSession(usuarioNuevo)
      void queryClient.invalidateQueries()
      window.location.assign('/')
    } catch (err) {
      setError(apiErrorMessage(err))
      setChanging(false)
    }
  }

  return (
    <div className="relative">
      <label htmlFor="cambiar-rol-prueba" className="sr-only">Cambiar rol activo</label>
      <select
        id="cambiar-rol-prueba"
        value={usuario.rol.slug}
        disabled={changing || roles.isLoading || roles.isError}
        onChange={(event) => void cambiarRol(event.target.value)}
        className="h-8 max-w-40 rounded-lg border border-gray-300 bg-white px-2 text-xs text-gray-700 disabled:opacity-50"
      >
        {!roles.data && <option value={usuario.rol.slug}>{usuario.rol.nombre}</option>}
        {roles.data?.map((rol) => (
          <option key={rol.slug} value={rol.slug} disabled={!rol.disponible}>
            {rol.nombre}{rol.disponible ? '' : ' (sin cuenta de prueba)'}
          </option>
        ))}
      </select>
      {(error || roles.isError) && (
        <p role="alert" className="absolute right-0 z-50 mt-2 w-60 rounded-lg bg-white p-2 text-xs text-gray-700 shadow-lg">
          {error || apiErrorMessage(roles.error)}
        </p>
      )}
    </div>
  )
}
