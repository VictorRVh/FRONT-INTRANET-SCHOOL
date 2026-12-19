import { Badge } from '@/components/ui/Badge'
import { formatDate, formatDateTime, formatMoney } from '@/lib/format'
import { getNestedValue } from './types'
import type { ColumnConfig } from './types'

interface CellValueProps {
  column: ColumnConfig
  record: Record<string, unknown>
}

export function CellValue({ column, record }: CellValueProps) {
  const kind = column.kind ?? 'text'

  let raw: unknown
  if (column.parts) {
    const joined = column.parts
      .map((part) => {
        const value = part.includes('.')
          ? getNestedValue(record, part)
          : record[part]
        return value === null || value === undefined ? '' : String(value)
      })
      .filter(Boolean)
      .join(' ')
    raw = joined || null
  } else {
    raw = column.path ? getNestedValue(record, column.path) : record[column.key]
  }

  if (raw === null || raw === undefined || raw === '') {
    return <span className="text-gray-500">—</span>
  }

  if (kind === 'boolean') {
    const isTrue = Boolean(raw)
    const labels = column.booleanLabels ?? ['No', 'Sí']
    const solid = column.solidWhenFalse ? !isTrue : isTrue
    return <Badge tone={solid ? 'solid' : 'neutral'}>{isTrue ? labels[1] : labels[0]}</Badge>
  }

  if (kind === 'date') return <span>{formatDate(String(raw))}</span>
  if (kind === 'datetime') return <span>{formatDateTime(String(raw))}</span>
  if (kind === 'currency') return <span className="tabular-nums">{formatMoney(String(raw))}</span>
  if (kind === 'badge') return <Badge>{String(raw)}</Badge>

  return <span title={String(raw)}>{String(raw)}</span>
}
