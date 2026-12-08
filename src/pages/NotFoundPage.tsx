import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <p className="text-5xl font-semibold text-zinc-900">404</p>
      <p className="text-sm text-zinc-500">Página no encontrada.</p>
      <Link
        to="/"
        className="mt-2 rounded-none bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
      >
        Volver al inicio
      </Link>
    </div>
  )
}
