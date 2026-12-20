import { useState } from 'react'
import { ArrowsLeftRight, Clock, MagnifyingGlass } from '@phosphor-icons/react'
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
  const ver = permisos?.ver ?? false
  const [dni, setDni] = useState('')
  const [buscaError, setBuscaError] = useState('')
  const [consultaDni, setConsultaDni] = useState<string | null>(null)
  const [modal, setModal] = useState<Modal>(null)

  function consultar() {
    const valor = dni.trim()
    if (!valor) {
      setBuscaError('Ingresa el DNI del estudiante.')
      return
    }
    if (!/^\d{6,12}$/.test(valor)) {
      setBuscaError('El DNI debe contener entre 6 y 12 dígitos.')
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
            <div className="w-44">
              <Input
                label="DNI del estudiante"
                labelHidden
                value={dni}
                onChange={(event) => {
                  setDni(event.target.value.replace(/\D/g, '').slice(0, 12))
                  setBuscaError('')
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') consultar()
                }}
                placeholder="DNI del estudiante"
                inputMode="numeric"
                maxLength={12}
              />
            </div>
            <Button variant="secondary" onClick={consultar}>
              <MagnifyingGlass size={16} weight="bold" />
              Consultar y matricular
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
          </>
        )}
      />

      {consultaDni && (
        <MatriculaModal
          key={consultaDni}
          dni={consultaDni}
          puedeCrear={permisos?.crear ?? false}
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
