import type { ReactNode } from 'react'

type BadgeTone = 'neutral' | 'solid'

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
}

const tones: Record<BadgeTone, string> = {
  neutral: 'border-zinc-300 bg-white text-zinc-600',
  solid: 'border-zinc-900 bg-zinc-900 text-white',
}

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-1 text-[12px] leading-4 font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  )
  
}
