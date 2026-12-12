import { isAxiosError } from 'axios'
import { Button } from '@/components/ui/Button'
import { apiErrorMessage } from '@/lib/http'

interface ListErrorProps {
  error: unknown
  onRetry: () => void
}

export function ListError({ error, onRetry }: ListErrorProps) {
  const status = isAxiosError(error) ? error.response?.status : undefined
  const message =
    status === 403
      ? 'No tienes permiso para ver esta sección.'
      : apiErrorMessage(error, 'No se pudieron cargar los datos.')

  return (
    <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
      <p className="text-sm text-gray-700">{message}</p>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Reintentar
      </Button>
    </div>
  )
}
