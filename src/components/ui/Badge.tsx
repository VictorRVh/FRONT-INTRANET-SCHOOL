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
      className={`inline-flex items-center rounded-none border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
