import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  action?: ReactNode
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-4 flex min-h-8 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-3xl">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{title}</h1>
        {description && <p className="mt-0.5 text-xs leading-5 text-zinc-500">{description}</p>}
      </div>
      {action && (
        <div className="flex min-w-0 max-w-full items-center justify-end gap-2 overflow-x-auto whitespace-nowrap">
          {action}
        </div>
      )}
    </div>
  )
}
