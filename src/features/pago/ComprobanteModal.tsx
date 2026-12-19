import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DownloadSimple, Printer } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoadingBlock } from '@/components/ui/LoadingBlock'
import { Modal } from '@/components/ui/Modal'
import { FormError } from '@/features/shared/FormError'
import { ListError } from '@/features/shared/ListError'
import { pagoApi } from '@/features/shared/api'
import type { PagoComprobanteData } from '@/features/shared/api'
import { formatDateTime, formatMoney } from '@/lib/format'
import { apiErrorMessage } from '@/lib/http'
import {
  descargarComprobantePdf,
  etiquetaTipoDocumento,
  imprimirComprobante,
  nombreEstudiante,
  numeroComprobante,
} from './comprobanteDocumento'
import type { FormatoComprobante } from './comprobanteDocumento'

interface ComprobanteModalProps {
  pagoId: number
  onClose: () => void
  /** Permiso para emitir comprobantes en pagos que aún no lo tienen. */
  puedeEmitir: boolean
}

function VistaTicket({ doc }: { doc: PagoComprobanteData }) {
  const c = doc.comprobante!
  const inst = doc.institucion
  const est = doc.estudiante
  const moneda = c.moneda || 'PEN'
  const observacion = c.observacion || doc.pago.observacion
  const sep = <div className="my-2 border-t border-dashed border-gray-900" />

  return (
    <div className="mx-auto w-full max-w-[300px] bg-white p-4 font-mono text-[11px] leading-4 text-gray-900 shadow-[0_4px_16px_rgba(0,0,0,.12)]">
      <div className="text-center">
        <p className="text-xs font-bold uppercase">
          {inst?.razon_social || inst?.nombre_comercial || 'Institución educativa'}
        </p>
        {inst?.ruc && <p>RUC: {inst.ruc}</p>}
        {inst?.direccion && <p className="text-[10px]">{inst.direccion}</p>}
        {inst?.telefono && <p className="text-[10px]">Tel.: {inst.telefono}</p>}
      </div>
      {sep}
      <div className="text-center">
        <p className="font-bold">{etiquetaTipoDocumento(c.tipo_documento)}</p>
        <p className="text-sm font-bold">{numeroComprobante(c)}</p>
        <p className="text-[10px]">Fecha de emisión: {formatDateTime(c.fecha_emision)}</p>
      </div>
      {sep}
      <div className="space-y-0.5">
        <p>Alumno: {nombreEstudiante(doc)}</p>
        {est?.dni && <p>DNI: {est.dni}</p>}
        {est?.codigo_estudiante && <p>Código: {est.codigo_estudiante}</p>}
        {doc.pago.medio_pago && <p>Medio de pago: {doc.pago.medio_pago}</p>}
        {doc.pago.numero_operacion && <p>N° operación: {doc.pago.numero_operacion}</p>}
      </div>
      {sep}
      <table className="w-full text-left">
        <tbody>
          {doc.detalles.map((detalle) => (
            <tr key={detalle.id}>
              <td className="py-1 pr-2 align-top">
                <span className="block">{detalle.descripcion || 'Pago'}</span>
                <span className="text-[10px] text-gray-600">
                  {Number(detalle.cantidad || 0)} x{' '}
                  {formatMoney(detalle.precio_unitario, moneda)}
                </span>
              </td>
              <td className="py-1 text-right align-top whitespace-nowrap tabular-nums">
                {formatMoney(detalle.importe, moneda)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {sep}
      <div className="space-y-1">
        <div className="flex justify-between gap-2">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatMoney(c.subtotal, moneda)}</span>
        </div>
        {Number(c.descuento) > 0 && (
          <div className="flex justify-between gap-2">
            <span>Descuento</span>
            <span className="tabular-nums">{formatMoney(c.descuento, moneda)}</span>
          </div>
        )}
        <div className="flex justify-between gap-2 text-sm font-bold">
          <span>TOTAL</span>
          <span className="tabular-nums">{formatMoney(c.total, moneda)}</span>
        </div>
      </div>
      {observacion && (
        <>
          {sep}
          <p className="text-[10px]">Obs.: {observacion}</p>
        </>
      )}
      {sep}
      <div className="space-y-0.5 text-center text-[10px]">
        <p>Representación impresa del comprobante electrónico</p>
        <p>Gracias por su pago</p>
      </div>
    </div>
  )
}

function VistaHoja({ doc }: { doc: PagoComprobanteData }) {
  const c = doc.comprobante!
  const inst = doc.institucion
  const est = doc.estudiante
  const moneda = c.moneda || 'PEN'
  const observacion = c.observacion || doc.pago.observacion

  return (
    <div className="mx-auto w-full max-w-2xl bg-white p-6 text-xs leading-5 text-gray-900 shadow-[0_4px_16px_rgba(0,0,0,.12)]">
      <div className="flex items-start justify-between gap-6 border-b-2 border-gray-900 pb-3">
        <div className="min-w-0">
          <p className="text-lg font-bold">
            {inst?.razon_social || inst?.nombre_comercial || 'Institución educativa'}
          </p>
          {inst?.ruc && <p className="text-[11px] text-gray-700">RUC: {inst.ruc}</p>}
          {inst?.direccion && <p className="text-[11px] text-gray-700">{inst.direccion}</p>}
          {inst?.telefono && <p className="text-[11px] text-gray-700">Tel.: {inst.telefono}</p>}
          {inst?.correo && <p className="text-[11px] text-gray-700">{inst.correo}</p>}
        </div>
        <div className="min-w-[210px] shrink-0 border border-gray-900 px-4 py-3 text-center">
          <p className="text-[10px] font-bold tracking-wide">
            {etiquetaTipoDocumento(c.tipo_documento)}
          </p>
          <p className="mt-1 text-base font-bold">{numeroComprobante(c)}</p>
          <p className="text-[10px] text-gray-700">
            Fecha de emisión: {formatDateTime(c.fecha_emision)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <p>
          <strong>Alumno:</strong> {nombreEstudiante(doc)}
        </p>
        <p>
          <strong>DNI:</strong> {est?.dni || '—'}
        </p>
        <p>
          <strong>Código:</strong> {est?.codigo_estudiante || '—'}
        </p>
        <p>
          <strong>Código de pago:</strong> {doc.pago.codigo_pago || '—'}
        </p>
        <p>
          <strong>Medio de pago:</strong> {doc.pago.medio_pago || '—'}
        </p>
        <p>
          <strong>N° operación:</strong> {doc.pago.numero_operacion || '—'}
        </p>
      </div>

      <table className="mt-4 w-full border-collapse">
        <thead>
          <tr className="bg-gray-50">
            <th className="border border-gray-900 px-2 py-1.5 text-left text-[11px]">Descripción</th>
            <th className="border border-gray-900 px-2 py-1.5 text-center text-[11px]">Cant.</th>
            <th className="border border-gray-900 px-2 py-1.5 text-right text-[11px]">P. unitario</th>
            <th className="border border-gray-900 px-2 py-1.5 text-right text-[11px]">Importe</th>
          </tr>
        </thead>
        <tbody>
          {doc.detalles.map((detalle) => (
            <tr key={detalle.id}>
              <td className="border border-gray-900 px-2 py-1.5 align-top">
                {detalle.descripcion || 'Pago'}
              </td>
              <td className="border border-gray-900 px-2 py-1.5 text-center align-top">
                {Number(detalle.cantidad || 0)}
              </td>
              <td className="border border-gray-900 px-2 py-1.5 text-right align-top whitespace-nowrap tabular-nums">
                {formatMoney(detalle.precio_unitario, moneda)}
              </td>
              <td className="border border-gray-900 px-2 py-1.5 text-right align-top whitespace-nowrap tabular-nums">
                {formatMoney(detalle.importe, moneda)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-3 ml-auto w-60 space-y-1">
        <div className="flex justify-between gap-2">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatMoney(c.subtotal, moneda)}</span>
        </div>
        {Number(c.descuento) > 0 && (
          <div className="flex justify-between gap-2">
            <span>Descuento</span>
            <span className="tabular-nums">{formatMoney(c.descuento, moneda)}</span>
          </div>
        )}
        <div className="flex justify-between gap-2 border-t border-gray-900 pt-1.5 text-sm font-bold">
          <span>TOTAL</span>
          <span className="tabular-nums">{formatMoney(c.total, moneda)}</span>
        </div>
      </div>

      {observacion && (
        <p className="mt-4 text-[11px]">
          <strong>Observación:</strong> {observacion}
        </p>
      )}

      <div className="mt-8 space-y-1 text-center text-[11px] text-gray-600">
        <p>Representación impresa del comprobante electrónico</p>
        <p>Gracias por su pago</p>
      </div>
    </div>
  )
}

export function ComprobanteModal({ pagoId, onClose, puedeEmitir }: ComprobanteModalProps) {
  const queryClient = useQueryClient()
  const [formato, setFormato] = useState<FormatoComprobante>('a4')
  const [pdfError, setPdfError] = useState('')

  const query = useQuery({
    queryKey: ['pago', 'comprobante', pagoId],
    queryFn: () => pagoApi.comprobante(pagoId),
  })

  const emitir = useMutation({
    mutationFn: () => pagoApi.emitirComprobante({ pago_id: pagoId, tipo_documento: 'boleta' }),
    onSuccess: (data) => {
      queryClient.setQueryData(['pago', 'comprobante', pagoId], data)
      void queryClient.invalidateQueries({ queryKey: ['pago'] })
    },
  })

  const doc = query.data
  const comprobante = doc?.comprobante

  function handlePdf() {
    if (!doc?.comprobante) return
    setPdfError('')
    try {
      descargarComprobantePdf(doc, formato)
    } catch (error) {
      setPdfError(apiErrorMessage(error, 'No se pudo generar el PDF.'))
    }
  }

  const footer = comprobante ? (
    <>
      <Button variant="secondary" onClick={onClose}>
        Cerrar
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          if (doc) imprimirComprobante(doc, formato)
        }}
      >
        <Printer size={16} />
        Imprimir
      </Button>
      <Button onClick={handlePdf}>
        <DownloadSimple size={16} />
        Descargar PDF digital
      </Button>
    </>
  ) : (
    <>
      <Button variant="secondary" onClick={onClose} disabled={emitir.isPending}>
        Cerrar
      </Button>
      {puedeEmitir && (
        <Button onClick={() => emitir.mutate()} loading={emitir.isPending}>
          Emitir comprobante
        </Button>
      )}
    </>
  )

  return (
    <Modal
      open
      title={
        doc?.pago.codigo_pago
          ? `Comprobante de pago — ${doc.pago.codigo_pago}`
          : `Comprobante de pago #${pagoId}`
      }
      onClose={onClose}
      maxWidthClassName="max-w-3xl"
      footer={footer}
    >
      {query.isLoading ? (
        <LoadingBlock className="py-12" />
      ) : query.isError ? (
        <ListError error={query.error} onRetry={() => void query.refetch()} />
      ) : !doc ? null : !comprobante ? (
        <div className="flex flex-col gap-4">
          <FormError error={emitir.error} />
          <EmptyState
            title="Este pago aún no tiene comprobante"
            description={
              puedeEmitir
                ? 'Puedes emitir el comprobante ahora; se asignará automáticamente el siguiente correlativo disponible.'
                : 'Pide a un usuario con permiso para registrar pagos que emita el comprobante.'
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-gray-600">
              Elige el formato de impresión o descarga. El PDF digital usa el mismo formato
              seleccionado.
            </p>
            <div
              role="group"
              aria-label="Formato de impresión"
              className="inline-flex rounded-lg border border-gray-300 bg-white p-1"
            >
              {(['ticket', 'a4'] as const).map((opcion) => (
                <button
                  key={opcion}
                  type="button"
                  aria-pressed={formato === opcion}
                  onClick={() => {
                    setFormato(opcion)
                    setPdfError('')
                  }}
                  className={`h-7 rounded-md px-3 text-xs font-medium transition-colors ${
                    formato === opcion
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {opcion === 'ticket' ? 'Ticket 80 mm' : 'Hoja A4'}
                </button>
              ))}
            </div>
          </div>

          {pdfError && (
            <p
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700"
              role="alert"
            >
              {pdfError}
            </p>
          )}

          <div className="max-h-[58vh] overflow-y-auto rounded-xl border border-line-soft bg-gray-75 p-4 sm:p-6">
            {formato === 'ticket' ? <VistaTicket doc={doc} /> : <VistaHoja doc={doc} />}
          </div>
        </div>
      )}
    </Modal>
  )
}
