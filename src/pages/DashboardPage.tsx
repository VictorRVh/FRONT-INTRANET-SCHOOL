import { Card } from '@/components/ui/Card'

export function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">Resumen general del sistema.</p>
      </div>

      <Card className="p-6">
        <p className="text-sm text-gray-600">Sin datos por mostrar todavía.</p>
      </Card>
    </div>
  )
}
