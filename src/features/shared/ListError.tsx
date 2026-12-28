import { ErrorState } from '@/features/errors/ErrorState'
import {
  httpErrorKind,
  tooManyRequestsDescription,
} from '@/features/errors/errorCatalog'

interface ListErrorProps {
  error: unknown
  onRetry: () => void
}

export function ListError({ error, onRetry }: ListErrorProps) {
  const kind = httpErrorKind(error)
  return (
    <ErrorState
      kind={kind}
      compact
      description={
        kind === 'tooManyRequests'
          ? tooManyRequestsDescription(error)
          : undefined
      }
      onAction={onRetry}
      actionLabel="Reintentar"
    />
  )
}
