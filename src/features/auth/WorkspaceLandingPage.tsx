import { ArrowRight, Buildings, ChalkboardTeacher } from '@phosphor-icons/react'
import { Link, Navigate } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { useAuthStore } from '@/stores/auth'

export function WorkspaceLandingPage() {
  const token = useAuthStore((state) => state.token)

  if (token) return <Navigate to="/intranet" replace />

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-75 px-4 py-8">
      <section
        aria-label="Espacios de trabajo"
        className="grid w-full max-w-4xl gap-4 sm:grid-cols-2"
      >
        <Link
          to="/login?workspace=intranet"
          aria-label="Intranet. Gestión escolar y seguimiento."
          className="block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-900"
        >
          <Card className="workspace-card-enter group flex min-h-64 flex-col justify-between p-7 transition-[transform,background-color,border-color] duration-200 ease-out hover:border-gray-400 hover:bg-gray-50 motion-safe:hover:-translate-y-1">
            <div className="flex items-start justify-between text-gray-700">
              <Buildings size={26} weight="regular" />
              <ArrowRight
                size={20}
                className="transition-transform motion-safe:group-hover:translate-x-1"
              />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Intranet</h1>
              <p className="mt-2 text-sm text-gray-600">Gestión escolar y seguimiento.</p>
            </div>
          </Card>
        </Link>

        <Link
          to="/login?workspace=aula-virtual"
          aria-label="Aula virtual. Planificación, clases y actividades."
          className="block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-900"
        >
          <Card className="workspace-card-enter workspace-card-enter-delayed group flex min-h-64 flex-col justify-between p-7 transition-[transform,background-color,border-color] duration-200 ease-out hover:border-gray-400 hover:bg-gray-50 motion-safe:hover:-translate-y-1">
            <div className="flex items-start justify-between text-gray-700">
              <ChalkboardTeacher size={26} weight="regular" />
              <ArrowRight
                size={20}
                className="transition-transform motion-safe:group-hover:translate-x-1"
              />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Aula virtual</h2>
              <p className="mt-2 text-sm text-gray-600">Planificación, clases y actividades.</p>
            </div>
          </Card>
        </Link>
      </section>
    </main>
  )
}
