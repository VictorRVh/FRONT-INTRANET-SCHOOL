import type { ReactNode } from 'react'
import { TabNavigation } from './TabNavigation'
import { usePageNavigation } from './PageNavigationContext'
import { PageNavigationMenu } from './PageNavigationMenu'

interface PageHeaderProps {
  title: string
  description?: string
  action?: ReactNode
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  const navigation = usePageNavigation()

  return (
    <div className="mb-4">
      <div className="flex min-h-8 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-prose">
          <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
          {description && <p className="mt-0.5 text-xs text-gray-600">{description}</p>}
        </div>
        {action && (
          <div className="flex min-w-0 max-w-full items-center justify-end gap-2 overflow-x-auto whitespace-nowrap">
            {action}
          </div>
        )}
      </div>
      {navigation?.placement === 'aside' ? (
        <div className="mt-2 lg:hidden">
          <PageNavigationMenu orientation="horizontal" />
        </div>
      ) : (
        (navigation?.tabs.length ?? 0) > 0 &&
        navigation && (
          <div className="mt-2 border-b border-gray-100">
            <TabNavigation
              scrollable
              label="Navegación de la vista"
              items={navigation.tabs}
              activeId={navigation.activeId}
              onSelect={navigation.onSelect}
            />
          </div>
        )
      )}
    </div>
  )
}
