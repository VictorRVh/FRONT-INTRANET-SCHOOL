import { Check, X } from '@phosphor-icons/react'
import { useFeedbackStore } from '@/stores/feedback'

export function FeedbackBadge() {
  const kind = useFeedbackStore((state) => state.kind)
  const message = useFeedbackStore((state) => state.message)
  const visible = useFeedbackStore((state) => state.visible)

  if (!visible) return null

  const isSuccess = kind === 'success'

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      aria-live={isSuccess ? 'polite' : 'assertive'}
    >
      <div
        role={isSuccess ? 'status' : 'alert'}
        className="feedback-badge-enter flex h-48 w-full max-w-lg flex-col items-center justify-center gap-4 rounded-none border border-gray-300 bg-white px-8 py-8 shadow-[0_8px_24px_rgba(19,19,19,.12)]"
      >
        <span className="flex size-16 shrink-0 items-center justify-center text-gray-900" aria-hidden="true">
          {isSuccess ? <Check size={64} weight="bold" /> : <X size={64} weight="bold" />}
        </span>
        <p className="text-lg leading-7 font-semibold text-gray-900">{message}</p>
      </div>
    </div>
  )
}
