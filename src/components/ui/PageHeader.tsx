import type { ReactNode } from 'react'
import { usePageNavigation } from './PageNavigationContext'
import { PageNavigationMenu } from './PageNavigationMenu'

interface PageHeaderProps {
  title: string
  description?: string
  action?: ReactNode
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  const navigation = usePageNavigation()
  const hasNavigation = (navigation?.tabs.length ?? 0) > 0

  return (
    <div className="mb-4">
      <div className="flex min-h-8 flex-col gap-2 lg:flex-row lg:items-center">
        <div className="max-w-prose shrink-0">
          <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
          {description && <p className="mt-0.5 text-xs text-gray-600">{description}</p>}
        </div>
        {hasNavigation && (
          <div className="min-w-0 flex-1 lg:px-4">
            <PageNavigationMenu />
          </div>
        )}
        {action && (
          <div className="flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2 lg:ml-auto">
            {action}
          </div>
        )}
      </div>
    </div>
  )
}
