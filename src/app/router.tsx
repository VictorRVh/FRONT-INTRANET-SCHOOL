import { Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { PageLoader } from '@/components/ui/PageLoader'
import { LoginPage } from '@/features/auth/LoginPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { PreinscripcionPublicaPage } from '@/features/preinscripcion-publica/lazy'
import { TrayectoriaPage } from '@/features/trayectoria/lazy'
import { MenuRoute, HomeRedirect } from './MenuRoute'
import { RequireAuth } from './RequireAuth'

export const router = createBrowserRouter([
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
        element: <AppShell />,
        children: [
          { index: true, element: <HomeRedirect /> },
          { path: 'perfil', element: <ProfilePage /> },
          {
            path: 'trayectoria-academica',
            element: (
              <Suspense fallback={<PageLoader />}>
                <TrayectoriaPage />
              </Suspense>
            ),
          },
          { path: '*', element: <MenuRoute /> },
        ],
      },
    ],
  },
])
