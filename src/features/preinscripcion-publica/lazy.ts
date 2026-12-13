import { lazy } from 'react'

/** Code-split del flujo público de preinscripción (fuera de RequireAuth). */
export const PreinscripcionPublicaPage = lazy(() =>
  import('./PreinscripcionPublicaPage').then((m) => ({
    default: m.PreinscripcionPublicaPage,
  })),
)
