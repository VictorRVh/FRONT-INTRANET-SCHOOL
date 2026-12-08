import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { useBreadcrumbs } from '@/features/navigation/useBreadcrumbs'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const breadcrumbs = useBreadcrumbs()

  return (
    <div className="min-h-screen bg-white">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="pt-14 lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 py-4 lg:px-6 lg:py-5">
          <Breadcrumbs items={breadcrumbs} />
          <Outlet />
        </div>
      </main>
    </div>
  )
}
