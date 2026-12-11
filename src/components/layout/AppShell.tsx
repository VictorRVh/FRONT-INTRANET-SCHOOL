import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useBreadcrumbs } from '@/features/navigation/useBreadcrumbs'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const breadcrumbs = useBreadcrumbs()

  return (
    <div className="min-h-screen bg-white">
      <Navbar onMenuClick={() => setSidebarOpen(true)} breadcrumbs={breadcrumbs} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="lg:pl-64" style={{ paddingTop: '3.5rem' }}>
        <div className="mx-auto w-full max-w-[1600px] px-4 py-6 lg:px-10 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
