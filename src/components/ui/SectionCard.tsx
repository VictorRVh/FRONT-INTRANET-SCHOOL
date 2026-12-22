import type { ReactNode } from 'react'
import { Card } from './Card'

interface SectionCardProps {
  title: string
  topRightAction?: ReactNode
  metaLine: ReactNode
  leftAction: ReactNode
  rightAction: ReactNode
}

export function SectionCard({
  title,
  topRightAction,
  metaLine,
  leftAction,
  rightAction,
}: SectionCardProps) {
  return (
    <Card className="flex h-full flex-col gap-2 border-gray-200 p-4">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h2 className="min-w-0 truncate text-base font-semibold text-gray-900">{title}</h2>
        <div className="flex shrink-0 items-center justify-end">{topRightAction}</div>
      </div>
      <div className="min-w-0 text-sm text-gray-600">{metaLine}</div>
      <div className="mt-auto flex min-h-8 items-end justify-between gap-2">
        <div className="min-w-0">{leftAction}</div>
        <div className="shrink-0">{rightAction}</div>
      </div>
    </Card>
  )
}
