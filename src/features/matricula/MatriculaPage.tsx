import { useState } from 'react'
import { ArrowsLeftRight, Clock, MagnifyingGlass, Path } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ActionButton } from '@/components/ui/ActionButton'
import { CrudPage } from '@/features/crud/CrudPage'
import { useMenuPermissions } from '@/features/shared/useMenuPermissions'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import { matriculaConfig } from './config'
import { MatriculaModal } from './MatriculaModal'
import { TrasladoModal } from './TrasladoModal'
import { HistorialModal } from './HistorialModal'

type Modal =
  | { tipo: 'traslado'; fila: Record<string, unknown> }
  | { tipo: 'historial'; fila: Record<string, unknown> }
  | null

export function MatriculaPage() {
  const permisos = useMenuPermissions('/matricula')
  const navigate = useNavigate()
  const ver = permisos?.ver ?? false
  const [dni, setDni] = useState('')
  const [buscaError, setBuscaError] = useState('')
  const [consultaDni, setConsultaDni] = useState<string | null>(null)
  const [modal, setModal] = useState<Modal>(null)

  function consultar() {
    const valor = dni.trim()
    if (!valor) {
      setBuscaError('Ingresa el DNI o código del estudiante.')
      return
    }
    const esDni = /^\d{6,12}$/.test(valor)
    const esCodigo = /^[A-Za-z0-9][A-Za-z0-9-]{3,29}$/.test(valor)
    if (!esDni && !esCodigo) {
      setBuscaError('Ingresa un DNI de 6 a 12 dígitos o un código de estudiante válido.')
      return
    }
    setBuscaError('')
    setConsultaDni(valor)
  }

  if (!ver) return <ForbiddenPage />

  return (
    <div>
      <CrudPage
        config={matriculaConfig}
        headerExtra={
          <>
            <div className="w-56">
              <Input
                label="DNI o código del estudiante"
                labelHidden
                value={dni}
                onChange={(event) => {
                  setDni(event.target.value.replace(/[^A-Za-z0-9-]/g, '').slice(0, 30))
                  setBuscaError('')
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') consultar()
                }}
                placeholder="DNI o código del estudiante"
                maxLength={30}
              />
            </div>
            <Button variant="secondary" onClick={consultar}>
              <MagnifyingGlass size={16} weight="bold" />
              Consultar estudiante
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/trayectoria-academica')}
            >
              <Path size={16} weight="bold" />
              Trayectoria académica
            </Button>
            {buscaError && (
              <span className="max-w-56 truncate text-xs text-gray-700" title={buscaError}>
                {buscaError}
              </span>
            )}
          </>
        }
        rowAction={(fila) => (
          <>
            {permisos?.editar && (
              <ActionButton
                label="Trasladar"
                onClick={() => setModal({ tipo: 'traslado', fila })}
              >
                <ArrowsLeftRight size={16} />
              </ActionButton>
            )}
            <ActionButton
              label="Historial"
              onClick={() => setModal({ tipo: 'historial', fila })}
            >
              <Clock size={16} />
            </ActionButton>
            <ActionButton
              label="Trayectoria"
              onClick={() => {
                const estudiante = fila.estudiante as { dni?: string | null } | undefined
                const dniFila = estudiante?.dni?.trim()
                if (dniFila) {
                  navigate(
                    `/trayectoria-academica?identificador=${encodeURIComponent(dniFila)}`,
                  )
                } else {
                  navigate(
                    `/trayectoria-academica?estudiante_id=${String(fila.estudiante_id ?? '')}`,
                  )
                }
              }}
            >
              <Path size={16} />
            </ActionButton>
          </>
        )}
      />

      {consultaDni && (
        <MatriculaModal
          key={consultaDni}
          dni={consultaDni}
          puedeCrear={permisos?.crear ?? false}
          puedeEditar={permisos?.editar ?? false}
          onClose={() => setConsultaDni(null)}
        />
      )}
      {modal?.tipo === 'traslado' && (
        <TrasladoModal matricula={modal.fila} onClose={() => setModal(null)} />
      )}
      {modal?.tipo === 'historial' && (
        <HistorialModal matricula={modal.fila} onClose={() => setModal(null)} />
      )}
    </div>
  )
}
