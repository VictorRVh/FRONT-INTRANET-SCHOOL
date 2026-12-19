function parseDate(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00`)
  }
  return new Date(value)
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const date = parseDate(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const date = parseDate(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('es-PE', { dateStyle: 'short' })
}

export function formatMoney(value: number | string | null | undefined, moneda = 'PEN'): string {
  if (value === null || value === undefined || value === '') return '—'
  const numero = typeof value === 'string' ? Number(value) : value
  if (Number.isNaN(numero)) return String(value)
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: moneda || 'PEN',
  }).format(numero)
}
