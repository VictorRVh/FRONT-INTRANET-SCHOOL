import { Modal } from '@/components/ui/Modal'
import { HistorialMatriculaTabla } from './HistorialMatriculaTabla'

interface HistorialModalProps {
  matricula: Record<string, unknown>
  onClose: () => void
}

export function HistorialModal({ matricula, onClose }: HistorialModalProps) {
  const matriculaId = Number(matricula.id)

  return (
    <Modal open title="Historial de matrícula" onClose={onClose} size="lg">
      <HistorialMatriculaTabla matriculaId={matriculaId} />
    </Modal>
  )
}
