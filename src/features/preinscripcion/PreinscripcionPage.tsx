import { useState } from 'react'
import { UserPlus } from '@phosphor-icons/react'
import { useQueryClient } from '@tanstack/react-query'
import { ActionButton } from '@/components/ui/ActionButton'
import { CrudPage } from '@/features/crud/CrudPage'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { apiErrorMessage, http } from '@/lib/http'
import { preinscripcionConfig } from './config'

export function PreinscripcionPage() {
  const permisos = useMenuPermissions('/preinscripcion')
  const queryClient = useQueryClient()
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [generando, setGenerando] = useState(false)

  const ver = permisos?.ver ?? false

  async function generarEstudiante(fila: Record<string, unknown>) {
    setGenerando(true)
    setError('')
    setMensaje('')
    try {
      const { data } = await http.post<{ message?: string }>('/preinscripcion/generar', {
        id: fila.id,
      })
      setMensaje(data.message ?? 'Estudiante generado')
      void queryClient.invalidateQueries({ queryKey: ['preinscripcion'] })
      void queryClient.invalidateQueries({ queryKey: ['estudiante'] })
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setGenerando(false)
    }
  }

  if (!ver) return <ForbiddenPage />

  return (
    <div className="grid gap-4">
      {(mensaje || error) && (
        <p
          className={`rounded-xl border px-3.5 py-2.5 text-sm ${
            error
              ? 'border-black/10 bg-zinc-50 text-zinc-700'
              : 'border-black/10 bg-zinc-50 text-zinc-900'
          }`}
        >
          {error || mensaje}
        </p>
      )}

      <CrudPage
        config={preinscripcionConfig}
        headerExtra={
          <span className="text-xs text-zinc-500">
            Al generar, el estudiante queda listo para matricularse por DNI en Matrículas.
          </span>
        }
        rowAction={(fila) =>
          fila.estado === 'Pendiente' ? (
            <ActionButton
              label="Generar estudiante"
              onClick={() => void generarEstudiante(fila)}
            >
              <UserPlus size={16} className={generando ? 'opacity-40' : ''} />
            </ActionButton>
          ) : null
        }
      />
    </div>
  )
}
