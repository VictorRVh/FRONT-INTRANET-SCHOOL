import { Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { PageLoader } from '@/components/ui/PageLoader'
import { LoginPage } from '@/features/auth/LoginPage'
import { WorkspaceLandingPage } from '@/features/auth/WorkspaceLandingPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { PreinscripcionPublicaPage } from '@/features/preinscripcion-publica/lazy'
import { TrayectoriaPage } from '@/features/trayectoria/lazy'
import { LegacyRouteRedirect, WorkspaceGuard, WorkspaceHome, WorkspaceMenuRoute } from './WorkspaceRoutes'
import { RequireAuth } from './RequireAuth'

export const router = createBrowserRouter([
  { path: '/', element: <WorkspaceLandingPage /> },
  { path: '/login', element: <LoginPage /> },
  {
    path: '/preinscripcion/nueva',
    element: (
      <Suspense fallback={<PageLoader />}>
        <PreinscripcionPublicaPage />
      </Suspense>
    ),
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: 'intranet',
        element: <WorkspaceGuard workspace="intranet" />,
        children: [
          {
            element: <AppShell workspace="intranet" />,
            children: [
              { index: true, element: <WorkspaceHome workspace="intranet" /> },
              { path: 'perfil', element: <ProfilePage /> },
              {
                path: 'trayectoria-academica',
                element: (
                  <Suspense fallback={<PageLoader />}>
                    <TrayectoriaPage />
                  </Suspense>
                ),
              },
              { path: '*', element: <WorkspaceMenuRoute workspace="intranet" /> },
            ],
          },
        ],
      },
      {
        path: 'aula-virtual',
        element: <WorkspaceGuard workspace="aula-virtual" />,
        children: [
          {
            element: <AppShell workspace="aula-virtual" />,
            children: [
              { index: true, element: <WorkspaceHome workspace="aula-virtual" /> },
              { path: 'perfil', element: <ProfilePage /> },
              { path: '*', element: <WorkspaceMenuRoute workspace="aula-virtual" /> },
            ],
          },
        ],
      },
      { path: '*', element: <LegacyRouteRedirect /> },
    ],
  },
])
