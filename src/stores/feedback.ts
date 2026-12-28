import { create } from 'zustand'

export type FeedbackKind = 'success' | 'error'

interface FeedbackState {
  kind: FeedbackKind
  message: string
  visible: boolean
  show: (kind: FeedbackKind, message: string) => void
  hide: () => void
}

let hideTimer: ReturnType<typeof setTimeout> | null = null

export const useFeedbackStore = create<FeedbackState>((set) => ({
  kind: 'success',
  message: '',
  visible: false,
  show: (kind, message) => {
    if (hideTimer) clearTimeout(hideTimer)
    set({ kind, message, visible: true })
    hideTimer = setTimeout(() => {
      set({ visible: false })
      hideTimer = null
    }, 3200)
  },
  hide: () => {
    if (hideTimer) clearTimeout(hideTimer)
    hideTimer = null
    set({ visible: false })
  },
}))
