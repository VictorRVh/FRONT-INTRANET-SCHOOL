import type { ReactNode } from 'react'

type BadgeTone = 'neutral' | 'solid'

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
}

const tones: Record<BadgeTone, string> = {
  neutral: 'border-gray-300 bg-white text-gray-700',
  solid: 'border-gray-900 bg-gray-900 text-white',
}

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-full border px-2 text-[12px] leading-4 font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
