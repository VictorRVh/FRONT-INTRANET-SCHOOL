import { Link } from 'react-router-dom'

export interface BreadcrumbItem {
  label: string
  to?: string
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  if (items.length <= 1) return null

  return (
    <nav aria-label="Ruta de navegación" className="min-w-0 overflow-hidden">
      <ol className="flex min-w-0 flex-nowrap items-center gap-1.5 overflow-hidden whitespace-nowrap text-sm">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 shrink items-center gap-1.5">
              {index > 0 && (
                <span aria-hidden className="shrink-0 text-gray-300">
                  /
                </span>
              )}
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  title={item.label}
                  className="block min-w-0 truncate text-gray-600 transition-colors hover:text-gray-900"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  title={item.label}
                  className={`block min-w-0 truncate ${isLast ? 'font-medium text-gray-900' : 'text-gray-600'}`}
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
