import { useMemo, useState } from 'react'
import { ArrowsLeftRight, Clock } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ActionButton } from '@/components/ui/ActionButton'
import { CrudPage } from '@/features/crud/CrudPage'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { fetchList } from '@/features/shared/api'
import { apiErrorMessage } from '@/lib/http'
import { matriculaConfig } from './config'
import { TrasladoModal } from './TrasladoModal'
import { HistorialModal } from './HistorialModal'

interface EstudianteHit {
  id: number
  nombres: string
  apellidos: string
  dni: string
}

type Modal = { tipo: 'traslado'; fila: Record<string, unknown> } | { tipo: 'historial'; fila: Record<string, unknown> } | null

export function MatriculaPage() {
  const permisos = useMenuPermissions('/matricula')
  const ver = permisos?.ver ?? false
  const [dni, setDni] = useState('')
  const [estudiante, setEstudiante] = useState<EstudianteHit | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [buscaError, setBuscaError] = useState('')
  const [modal, setModal] = useState<Modal>(null)

  async function buscar() {
    const valor = dni.trim()
    if (!valor) return
    setBuscando(true)
    setBuscaError('')
    try {
      const res = await fetchList<EstudianteHit>('estudiante', {
        perPage: 5,
        page: 1,
        sort: 'id',
        direction: 'desc',
        fields: [{ field: 'dni', value: valor }],
      })
      if (res.data.length === 0) {
        setEstudiante(null)
        setBuscaError('No se encontró ningún estudiante con ese DNI.')
      } else {
        setEstudiante(res.data[0])
      }
    } catch (error) {
      setBuscaError(apiErrorMessage(error))
    } finally {
      setBuscando(false)
    }
  }

  function limpiar() {
    setEstudiante(null)
    setDni('')
    setBuscaError('')
  }

  const config = useMemo(
    () =>
      estudiante
        ? {
            ...matriculaConfig,
            fixedFields: { estudiante_id: estudiante.id },
          }
        : matriculaConfig,
    [estudiante],
  )

  if (!ver) return <ForbiddenPage />

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-44">
          <Input
            label="DNI del estudiante"
            value={dni}
            onChange={(event) => setDni(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') void buscar()
            }}
            placeholder="73456789"
            maxLength={12}
          />
        </div>
        <Button variant="secondary" onClick={() => void buscar()} loading={buscando}>
          Buscar
        </Button>
        {estudiante && (
          <div className="flex items-center gap-3 rounded-xl border border-black/10 bg-zinc-50 px-3.5 py-2">
            <span className="text-sm">
              <span className="font-semibold text-zinc-900">
                {estudiante.nombres} {estudiante.apellidos}
              </span>
              <span className="text-zinc-500"> · DNI {estudiante.dni}</span>
            </span>
            <button
              type="button"
              onClick={limpiar}
              className="text-xs font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline"
            >
              Limpiar
            </button>
          </div>
        )}
      </div>

      {buscaError && (
        <p className="rounded-xl border border-black/10 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-700">
          {buscaError}
        </p>
      )}

      {estudiante && (
        <p className="text-sm text-zinc-500">
          Pulsa <span className="font-medium text-zinc-900">Nuevo</span> para matricularlo en un
          aula, o revisa su historial con los botones de la tabla.
        </p>
      )}

      <CrudPage
        key={estudiante?.id ?? 'todos'}
        config={config}
        rowAction={(fila) => (
          <>
            <ActionButton
              label="Trasladar"
              onClick={() => setModal({ tipo: 'traslado', fila })}
            >
              <ArrowsLeftRight size={16} />
            </ActionButton>
            <ActionButton
              label="Historial"
              onClick={() => setModal({ tipo: 'historial', fila })}
            >
              <Clock size={16} />
            </ActionButton>
          </>
        )}
      />

      {modal?.tipo === 'traslado' && (
        <TrasladoModal matricula={modal.fila} onClose={() => setModal(null)} />
      )}
      {modal?.tipo === 'historial' && (
        <HistorialModal matricula={modal.fila} onClose={() => setModal(null)} />
      )}
    </div>
  )
}
