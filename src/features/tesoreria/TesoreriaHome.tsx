import { Link } from 'react-router-dom'
import { menuIcon } from '@/components/icons/menuIcon'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'

interface TesoreriaItem {
  id: number
  nombre: string
  icono: string | null
  ruta: string
}

export function TesoreriaHome({ items }: { items: TesoreriaItem[] }) {
  return (
    <section>
      <PageHeader title="Tesorería" />
      {items.length > 0 ? (
        <nav aria-label="Secciones de tesorería" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => {
            const Icon = menuIcon(item.icono)

            return (
              <Link
                key={item.id}
                to={item.ruta}
                className="group flex min-h-32 flex-col items-start justify-between gap-6 bg-gray-75 p-6 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
              >
                <Icon size={24} aria-hidden="true" className="text-gray-700 group-hover:text-gray-900" />
                <span className="text-base font-semibold text-gray-900">{item.nombre}</span>
              </Link>
            )
          })}
        </nav>
      ) : (
        <EmptyState title="Sin secciones disponibles" />
      )}
    </section>
  )
}
