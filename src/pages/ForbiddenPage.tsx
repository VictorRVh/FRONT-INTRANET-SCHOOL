import { ErrorState } from '@/features/errors/ErrorState'

export function ForbiddenPage() {
  return <ErrorState kind="forbidden" />
}
