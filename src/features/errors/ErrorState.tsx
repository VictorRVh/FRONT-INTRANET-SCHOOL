import { WarningCircle } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import type { CommonErrorKind } from './errorCatalog'
import { commonErrorContent } from './errorCatalog'

interface ErrorStateProps {
  kind: CommonErrorKind
  compact?: boolean
  description?: string
  actionLabel?: string
  onAction?: () => void
  onSecondaryAction?: () => void
  secondaryLabel?: string
}

export function ErrorState({
  kind,
  compact = false,
  description,
  actionLabel,
  onAction,
  onSecondaryAction,
  secondaryLabel = 'Volver',
}: ErrorStateProps) {
  const navigate = useNavigate()
  const content = commonErrorContent(kind)

  const primary = onAction ?? (() => {
    if (kind === 'unauthorized') {
      navigate('/login', { replace: true })
    } else if (kind === 'network' || kind === 'chunkLoad' || kind === 'errorBoundary') {
      window.location.reload()
    } else {
      navigate('/', { replace: true })
    }
  })

  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 px-6 text-center ${
        compact ? 'py-12' : 'min-h-[50vh]'
      }`}
    >
      <WarningCircle size={32} className="text-gray-700" aria-hidden="true" />
      {content.code ? (
        <p className="text-xl leading-7 font-semibold text-gray-900">{content.code}</p>
      ) : null}
      <div className="flex max-w-prose flex-col gap-2">
        <p className="text-base leading-6 font-semibold text-gray-900">{content.title}</p>
        <p className="text-sm leading-5 text-gray-600">
          {description ?? content.description}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {onSecondaryAction ? (
          <Button variant="secondary" onClick={onSecondaryAction}>
            {secondaryLabel}
          </Button>
        ) : null}
        <Button onClick={primary}>{actionLabel ?? content.actionLabel}</Button>
      </div>
    </div>
  )
}
