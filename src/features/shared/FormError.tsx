import { apiErrorMessage } from '@/lib/http'

interface FormErrorProps {
  error: unknown
}

export function FormError({ error }: FormErrorProps) {
  if (!error) return null
  return (
    <div className="rounded-xl border border-black/10 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-700" role="alert">
      {apiErrorMessage(error)}
    </div>
  )
}
