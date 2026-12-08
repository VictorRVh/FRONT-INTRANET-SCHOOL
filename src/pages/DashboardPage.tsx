import { Card } from '@/components/ui/Card'

export function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500">Resumen general del sistema.</p>
      </div>

      <Card className="p-6">
        <p className="text-sm text-zinc-500">Sin datos por mostrar todavía.</p>
      </Card>
    </div>
  )
}
