import { ErrorState } from '@/features/errors/ErrorState'

export function NotFoundPage() {
  return <ErrorState kind="notFound" />
}
