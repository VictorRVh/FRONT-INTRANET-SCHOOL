import { Card } from '@/components/ui/Card'

interface PlaceholderPageProps {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">{title}</h1>
        <p className="mt-1 text-sm text-zinc-500">Módulo en preparación.</p>
      </div>

      <Card className="p-6">
        <p className="text-sm text-zinc-500">Esta sección estará disponible en una próxima iteración.</p>
      </Card>
    </div>
  )
}
