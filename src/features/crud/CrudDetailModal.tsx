import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Spinner'
import { apiErrorMessage } from '@/lib/http'
import { viewOne } from '../shared/api'
import { CellValue } from './CellValue'
import type { CrudConfig } from './types'

interface CrudDetailModalProps {
  config: CrudConfig
  recordId: number | null
  onClose: () => void
}

function Row({ label, numeric = false, children }: { label: string; numeric?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-gray-100 py-4 first:border-t-0">
      <dt className="shrink-0 text-sm text-gray-600">{label}</dt>
      <dd className={`text-sm text-gray-900 ${numeric ? 'text-right tabular-nums' : 'text-left'}`}>{children}</dd>
    </div>
  )
}

export function CrudDetailModal({ config, recordId, onClose }: CrudDetailModalProps) {
  const query = useQuery({
    queryKey: [config.queryKey, 'detail', recordId],
    queryFn: () => viewOne<Record<string, unknown>>(config.resource, recordId as number),
    enabled: recordId !== null,
  })

  const record = query.data

  if (recordId === null) return null

  return (
    <Modal
      open
      title={`Detalle — ${config.singular ?? config.title}`}
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      {query.isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner />
        </div>
      ) : query.isError ? (
        <p className="py-4 text-sm text-gray-700">{apiErrorMessage(query.error)}</p>
      ) : record ? (
        <dl>
          {config.columns.map((column) => (
            <Row key={column.key} label={column.label} numeric={column.numeric}>
              <CellValue column={column} record={record} />
            </Row>
          ))}
        </dl>
      ) : null}
    </Modal>
  )
}
