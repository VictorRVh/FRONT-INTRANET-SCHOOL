import { apiErrorMessage } from '@/lib/http'

interface FormErrorProps {
  error: unknown
}

export function FormError({ error }: FormErrorProps) {
  if (!error) return null
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700" role="alert">
      {apiErrorMessage(error)}
    </div>
  )
}
