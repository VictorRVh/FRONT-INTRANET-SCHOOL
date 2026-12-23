import { lazy } from 'react'

export const TrayectoriaPage = lazy(() =>
  import('./TrayectoriaPage').then((m) => ({ default: m.TrayectoriaPage })),
)
