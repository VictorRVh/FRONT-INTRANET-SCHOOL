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
    <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <p className="text-sm text-zinc-700">{message}</p>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Reintentar
      </Button>
    </div>
  )
}
