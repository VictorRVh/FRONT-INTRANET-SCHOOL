import { jsPDF } from 'jspdf'
import { formatDateTime } from '@/lib/format'
import type { PagoComprobanteData } from '@/features/shared/api'

export type FormatoComprobante = 'ticket' | 'a4'

export function etiquetaTipoDocumento(tipo: string | null | undefined): string {
  if (tipo === 'factura') return 'FACTURA ELECTRÓNICA'
  if (tipo === 'boleta') return 'BOLETA DE VENTA ELECTRÓNICA'
  return 'COMPROBANTE DE PAGO'
}

export function numeroComprobante(comprobante: {
  serie?: string | null
  correlativo?: string | null
}): string {
  const partes = [comprobante.serie, comprobante.correlativo].filter(Boolean)
  return partes.length > 0 ? partes.join('-') : '—'
}

export function nombreEstudiante(doc: PagoComprobanteData): string {
  const estudiante = doc.estudiante
  if (!estudiante) return '—'
  return [estudiante.nombres, estudiante.apellidos].filter(Boolean).join(' ').trim() || '—'
}

function monto(value: number, moneda: string): string {
  const simbolo = moneda === 'USD' ? 'US$' : 'S/'
  return `${simbolo} ${Number(value || 0).toFixed(2)}`
}

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function nombreEmisor(doc: PagoComprobanteData): string {
  const inst = doc.institucion
  return inst?.razon_social || inst?.nombre_comercial || 'Institución educativa'
}

function totalesHtml(doc: PagoComprobanteData): string {
  const c = doc.comprobante
  if (!c) return ''
  const moneda = c.moneda || 'PEN'
  const descuento =
    Number(c.descuento) > 0
      ? `<div class="fila"><span>Descuento</span><span>${esc(monto(c.descuento, moneda))}</span></div>`
      : ''
  return `
    <div class="fila"><span>Subtotal</span><span>${esc(monto(c.subtotal, moneda))}</span></div>
    ${descuento}
    <div class="fila total"><span>TOTAL</span><span>${esc(monto(c.total, moneda))}</span></div>
  `
}

function htmlTicket(doc: PagoComprobanteData): string {
  const c = doc.comprobante
  if (!c) return ''
  const inst = doc.institucion
  const est = doc.estudiante
  const moneda = c.moneda || 'PEN'
  const filas = doc.detalles
    .map((detalle) => {
      const descripcion = esc(detalle.descripcion || 'Pago')
      const cantidad = Number(detalle.cantidad || 0)
      const unitario = esc(monto(detalle.precio_unitario, moneda))
      return `<tr>
        <td>${descripcion}<br><span class="mini">${esc(cantidad)} x ${unitario}</span></td>
        <td class="der">${esc(monto(detalle.importe, moneda))}</td>
      </tr>`
    })
    .join('')

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${esc(etiquetaTipoDocumento(c.tipo_documento))} ${esc(numeroComprobante(c))}</title>
<style>
  @page { size: 80mm auto; margin: 4mm; }
  * { box-sizing: border-box; }
  body { margin: 0; width: 72mm; font-family: "Courier New", Courier, monospace; font-size: 10px; line-height: 1.4; color: #000; }
  .centro { text-align: center; }
  .titulo { font-size: 12px; font-weight: 700; }
  .mini { font-size: 9px; }
  .sep { border-top: 1px dashed #000; margin: 6px 0; }
  .fila { display: flex; justify-content: space-between; gap: 8px; }
  .total { font-size: 12px; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; font-size: 10px; }
  td { padding: 2px 0; vertical-align: top; }
  .der { text-align: right; white-space: nowrap; }
</style>
</head>
<body>
  <div class="centro">
    <div class="titulo">${esc(nombreEmisor(doc))}</div>
    ${inst?.ruc ? `<div>RUC: ${esc(inst.ruc)}</div>` : ''}
    ${inst?.direccion ? `<div class="mini">${esc(inst.direccion)}</div>` : ''}
    ${inst?.telefono ? `<div class="mini">Tel.: ${esc(inst.telefono)}</div>` : ''}
  </div>
  <div class="sep"></div>
  <div class="centro">
    <div><strong>${esc(etiquetaTipoDocumento(c.tipo_documento))}</strong></div>
    <div class="titulo">${esc(numeroComprobante(c))}</div>
    <div class="mini">Fecha de emisión: ${esc(formatDateTime(c.fecha_emision))}</div>
  </div>
  <div class="sep"></div>
  <div>
    <div>Alumno: ${esc(nombreEstudiante(doc))}</div>
    ${est?.dni ? `<div>DNI: ${esc(est.dni)}</div>` : ''}
    ${est?.codigo_estudiante ? `<div>Código: ${esc(est.codigo_estudiante)}</div>` : ''}
    ${doc.pago.medio_pago ? `<div>Medio de pago: ${esc(doc.pago.medio_pago)}</div>` : ''}
    ${doc.pago.numero_operacion ? `<div>N° operación: ${esc(doc.pago.numero_operacion)}</div>` : ''}
  </div>
  <div class="sep"></div>
  <table><tbody>${filas}</tbody></table>
  <div class="sep"></div>
  ${totalesHtml(doc)}
  ${
    c.observacion || doc.pago.observacion
      ? `<div class="sep"></div><div class="mini">Obs.: ${esc(c.observacion || doc.pago.observacion)}</div>`
      : ''
  }
  <div class="sep"></div>
  <div class="centro mini">
    <div>Representación impresa del comprobante electrónico</div>
    <div>Gracias por su pago</div>
  </div>
</body>
</html>`
}

function htmlHoja(doc: PagoComprobanteData): string {
  const c = doc.comprobante
  if (!c) return ''
  const inst = doc.institucion
  const est = doc.estudiante
  const moneda = c.moneda || 'PEN'
  const filas = doc.detalles
    .map((detalle) => {
      return `<tr>
        <td>${esc(detalle.descripcion || 'Pago')}</td>
        <td class="centro">${esc(Number(detalle.cantidad || 0))}</td>
        <td class="der">${esc(monto(detalle.precio_unitario, moneda))}</td>
        <td class="der">${esc(monto(detalle.importe, moneda))}</td>
      </tr>`
    })
    .join('')

  const descuento =
    Number(c.descuento) > 0
      ? `<div class="fila"><span>Descuento</span><span>${esc(monto(c.descuento, moneda))}</span></div>`
      : ''

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${esc(etiquetaTipoDocumento(c.tipo_documento))} ${esc(numeroComprobante(c))}</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 11px; line-height: 1.5; color: #111; }
  .cabecera { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; border-bottom: 2px solid #111; padding-bottom: 12px; }
  .emisor h1 { margin: 0 0 4px; font-size: 18px; }
  .emisor p { margin: 0; font-size: 10px; color: #333; }
  .documento { border: 1px solid #111; padding: 10px 14px; text-align: center; min-width: 210px; }
  .documento .tipo { font-size: 10px; font-weight: 700; letter-spacing: .04em; }
  .documento .numero { font-size: 16px; font-weight: 700; margin-top: 4px; }
  .documento .fecha { font-size: 10px; color: #333; margin-top: 2px; }
  .datos { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; margin: 16px 0; }
  .datos strong { font-weight: 700; }
  .tabla { width: 100%; border-collapse: collapse; margin-top: 12px; }
  .tabla th { background: #f2f2f2; border: 1px solid #111; padding: 6px 8px; font-size: 10px; text-align: left; }
  .tabla td { border: 1px solid #111; padding: 6px 8px; vertical-align: top; }
  .centro { text-align: center; }
  .der { text-align: right; white-space: nowrap; }
  .totales { margin-left: auto; margin-top: 10px; width: 240px; }
  .fila { display: flex; justify-content: space-between; padding: 3px 0; }
  .total { border-top: 1px solid #111; margin-top: 4px; padding-top: 6px; font-weight: 700; font-size: 13px; }
  .observacion { margin-top: 14px; font-size: 10px; }
  .pie { margin-top: 36px; text-align: center; font-size: 10px; color: #555; }
</style>
</head>
<body>
  <div class="cabecera">
    <div class="emisor">
      <h1>${esc(nombreEmisor(doc))}</h1>
      ${inst?.ruc ? `<p>RUC: ${esc(inst.ruc)}</p>` : ''}
      ${inst?.direccion ? `<p>${esc(inst.direccion)}</p>` : ''}
      ${inst?.telefono ? `<p>Tel.: ${esc(inst.telefono)}</p>` : ''}
      ${inst?.correo ? `<p>${esc(inst.correo)}</p>` : ''}
    </div>
    <div class="documento">
      <div class="tipo">${esc(etiquetaTipoDocumento(c.tipo_documento))}</div>
      <div class="numero">${esc(numeroComprobante(c))}</div>
      <div class="fecha">Fecha de emisión: ${esc(formatDateTime(c.fecha_emision))}</div>
    </div>
  </div>

  <div class="datos">
    <div><strong>Alumno:</strong> ${esc(nombreEstudiante(doc))}</div>
    <div><strong>DNI:</strong> ${esc(est?.dni || '—')}</div>
    <div><strong>Código:</strong> ${esc(est?.codigo_estudiante || '—')}</div>
    <div><strong>Código de pago:</strong> ${esc(doc.pago.codigo_pago || '—')}</div>
    <div><strong>Medio de pago:</strong> ${esc(doc.pago.medio_pago || '—')}</div>
    <div><strong>N° operación:</strong> ${esc(doc.pago.numero_operacion || '—')}</div>
  </div>

  <table class="tabla">
    <thead>
      <tr>
        <th>Descripción</th>
        <th class="centro">Cant.</th>
        <th class="der">P. unitario</th>
        <th class="der">Importe</th>
      </tr>
    </thead>
    <tbody>${filas}</tbody>
  </table>

  <div class="totales">
    <div class="fila"><span>Subtotal</span><span>${esc(monto(c.subtotal, moneda))}</span></div>
    ${descuento}
    <div class="fila total"><span>TOTAL</span><span>${esc(monto(c.total, moneda))}</span></div>
  </div>

  ${
    c.observacion || doc.pago.observacion
      ? `<div class="observacion"><strong>Observación:</strong> ${esc(c.observacion || doc.pago.observacion)}</div>`
      : ''
  }

  <div class="pie">
    <div>Representación impresa del comprobante electrónico</div>
    <div>Gracias por su pago</div>
  </div>
</body>
</html>`
}

function imprimirHtml(html: string, titulo: string): void {
  const iframe = document.createElement('iframe')
  iframe.setAttribute('title', titulo)
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  iframe.setAttribute('aria-hidden', 'true')
  document.body.appendChild(iframe)

  const ventana = iframe.contentWindow
  if (!ventana) {
    iframe.remove()
    return
  }

  ventana.document.open()
  ventana.document.write(html)
  ventana.document.close()

  let limpiarHecho = false
  const limpiar = () => {
    if (limpiarHecho) return
    limpiarHecho = true
    window.setTimeout(() => iframe.remove(), 500)
  }
  ventana.addEventListener('afterprint', limpiar, { once: true })

  window.setTimeout(() => {
    try {
      ventana.focus()
      ventana.print()
    } finally {
      window.setTimeout(limpiar, 30_000)
    }
  }, 250)
}

export function imprimirComprobante(doc: PagoComprobanteData, formato: FormatoComprobante): void {
  if (!doc.comprobante) return
  const html = formato === 'ticket' ? htmlTicket(doc) : htmlHoja(doc)
  imprimirHtml(html, `${etiquetaTipoDocumento(doc.comprobante.tipo_documento)} ${numeroComprobante(doc.comprobante)}`)
}

function nombreArchivo(doc: PagoComprobanteData): string {
  const c = doc.comprobante
  const base =
    (c && [c.serie, c.correlativo].filter(Boolean).join('-')) ||
    doc.pago.codigo_pago ||
    `pago-${doc.pago.id}`
  return `${base}.pdf`.replace(/[^A-Za-z0-9._-]/g, '_')
}

function construirPdfHoja(doc: PagoComprobanteData): jsPDF {
  const c = doc.comprobante!
  const inst = doc.institucion
  const est = doc.estudiante
  const moneda = c.moneda || 'PEN'
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const margen = 18
  const anchoUtil = 210 - margen * 2
  const derecha = 210 - margen

  // Cabecera: emisor a la izquierda y recuadro del comprobante a la derecha.
  pdf.setTextColor(17, 17, 17)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(14)
  const nombre = nombreEmisor(doc)
  const nombreLineas = pdf.splitTextToSize(nombre, 104) as string[]
  pdf.text(nombreLineas, margen, 21)

  let y = 21 + nombreLineas.length * 5.2
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(8.5)
  const lineasEmisor = [
    inst?.ruc ? `RUC: ${inst.ruc}` : null,
    inst?.direccion || null,
    inst?.telefono ? `Tel.: ${inst.telefono}` : null,
    inst?.correo || null,
  ].filter((linea): linea is string => Boolean(linea))
  for (const linea of lineasEmisor) {
    pdf.text(linea, margen, y)
    y += 4.2
  }

  pdf.setDrawColor(17, 17, 17)
  pdf.setLineWidth(0.4)
  const cajaX = 130
  const cajaY = 14
  const cajaAncho = 62
  const cajaAlto = 27
  pdf.rect(cajaX, cajaY, cajaAncho, cajaAlto)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(8)
  pdf.text(etiquetaTipoDocumento(c.tipo_documento), cajaX + cajaAncho / 2, cajaY + 7, { align: 'center' })
  pdf.setFontSize(12.5)
  pdf.text(numeroComprobante(c), cajaX + cajaAncho / 2, cajaY + 15.5, { align: 'center' })
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(7.5)
  pdf.text(`Fecha de emisión: ${formatDateTime(c.fecha_emision)}`, cajaX + cajaAncho / 2, cajaY + 22.5, {
    align: 'center',
  })

  y = Math.max(y + 3, cajaY + cajaAlto + 6)
  pdf.setDrawColor(17, 17, 17)
  pdf.setLineWidth(0.5)
  pdf.line(margen, y, derecha, y)
  y += 8

  // Datos del alumno y del pago.
  pdf.setFontSize(9)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Alumno:', margen, y)
  pdf.setFont('helvetica', 'normal')
  pdf.text(nombreEstudiante(doc), margen + 16, y)
  pdf.setFont('helvetica', 'bold')
  pdf.text('DNI:', 135, y)
  pdf.setFont('helvetica', 'normal')
  pdf.text(est?.dni || '—', 145, y)
  y += 5.2

  pdf.setFont('helvetica', 'bold')
  pdf.text('Código:', margen, y)
  pdf.setFont('helvetica', 'normal')
  pdf.text(est?.codigo_estudiante || '—', margen + 16, y)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Código de pago:', 135, y)
  pdf.setFont('helvetica', 'normal')
  pdf.text(doc.pago.codigo_pago || '—', 160, y)
  y += 5.2

  pdf.setFont('helvetica', 'bold')
  pdf.text('Medio de pago:', margen, y)
  pdf.setFont('helvetica', 'normal')
  pdf.text(doc.pago.medio_pago || '—', margen + 25, y)
  pdf.setFont('helvetica', 'bold')
  pdf.text('N° operación:', 135, y)
  pdf.setFont('helvetica', 'normal')
  pdf.text(doc.pago.numero_operacion || '—', 160, y)
  y += 9

  // Tabla de detalles.
  const columnas = { desc: margen + 3, cant: 130, unit: 163, importe: derecha - 3 }
  const dibujarCabecera = () => {
    pdf.setFillColor(242, 242, 242)
    pdf.rect(margen, y, anchoUtil, 7, 'F')
    pdf.setDrawColor(17, 17, 17)
    pdf.setLineWidth(0.25)
    pdf.rect(margen, y, anchoUtil, 7)
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(8)
    pdf.text('Descripción', columnas.desc, y + 4.6)
    pdf.text('Cant.', columnas.cant, y + 4.6, { align: 'right' })
    pdf.text('P. unitario', columnas.unit, y + 4.6, { align: 'right' })
    pdf.text('Importe', columnas.importe, y + 4.6, { align: 'right' })
    y += 7
  }
  dibujarCabecera()

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(8.5)
  for (const detalle of doc.detalles) {
    const lineas = pdf.splitTextToSize(detalle.descripcion || 'Pago', 98) as string[]
    const altoFila = Math.max(7, lineas.length * 4.2 + 3)
    if (y + altoFila > 260) {
      pdf.addPage()
      y = margen
      dibujarCabecera()
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(8.5)
    }
    pdf.text(lineas, columnas.desc, y + 4.6)
    pdf.text(String(Number(detalle.cantidad || 0)), columnas.cant, y + 4.6, { align: 'right' })
    pdf.text(monto(detalle.precio_unitario, moneda), columnas.unit, y + 4.6, { align: 'right' })
    pdf.text(monto(detalle.importe, moneda), columnas.importe, y + 4.6, { align: 'right' })
    y += altoFila
    pdf.setDrawColor(210, 210, 210)
    pdf.setLineWidth(0.15)
    pdf.line(margen, y, derecha, y)
    pdf.setDrawColor(17, 17, 17)
  }

  // Totales.
  y += 4
  const totalX = 135
  const totalValorX = derecha - 3
  pdf.setFontSize(8.5)
  const filaTotal = (etiqueta: string, valor: string, bold = false) => {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal')
    pdf.text(etiqueta, totalX, y)
    pdf.text(valor, totalValorX, y, { align: 'right' })
    y += 5
  }
  filaTotal('Subtotal', monto(c.subtotal, moneda))
  if (Number(c.descuento) > 0) filaTotal('Descuento', monto(c.descuento, moneda))
  pdf.setDrawColor(17, 17, 17)
  pdf.setLineWidth(0.3)
  pdf.line(totalX, y - 1, totalValorX, y - 1)
  y += 2
  pdf.setFontSize(10.5)
  pdf.setFont('helvetica', 'bold')
  pdf.text('TOTAL', totalX, y)
  pdf.text(monto(c.total, moneda), totalValorX, y, { align: 'right' })
  y += 8

  const observacion = c.observacion || doc.pago.observacion
  if (observacion) {
    pdf.setFontSize(8)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Observación:', margen, y)
    pdf.setFont('helvetica', 'normal')
    const lineasObs = pdf.splitTextToSize(observacion, anchoUtil - 22) as string[]
    pdf.text(lineasObs, margen + 22, y)
    y += lineasObs.length * 4
  }

  // Pie de página.
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(8)
  pdf.setTextColor(90, 90, 90)
  pdf.setDrawColor(200, 200, 200)
  pdf.setLineWidth(0.2)
  const pieY = Math.max(y + 14, 272)
  pdf.line(margen, pieY - 6, derecha, pieY - 6)
  pdf.text('Representación impresa del comprobante electrónico', 105, pieY, { align: 'center' })
  pdf.text('Gracias por su pago', 105, pieY + 4.5, { align: 'center' })

  return pdf
}

function construirPdfTicket(doc: PagoComprobanteData): jsPDF {
  const c = doc.comprobante!
  const inst = doc.institucion
  const est = doc.estudiante
  const moneda = c.moneda || 'PEN'
  const lineasDetalle = doc.detalles.reduce((total, detalle) => {
    return total + Math.max(1, Math.ceil((detalle.descripcion || 'Pago').length / 34))
  }, 0)
  const observacion = c.observacion || doc.pago.observacion
  const alto = Math.min(420, Math.max(140, 118 + lineasDetalle * 5 + (observacion ? 12 : 0)))

  const pdf = new jsPDF({ unit: 'mm', format: [80, alto], orientation: 'portrait' })
  const centro = 40
  const margen = 6
  const derecha = 74
  let y = 10

  pdf.setTextColor(0, 0, 0)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(9.5)
  const nombreLineas = pdf.splitTextToSize(nombreEmisor(doc), 68) as string[]
  pdf.text(nombreLineas, centro, y, { align: 'center' })
  y += nombreLineas.length * 4.2

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(7.5)
  if (inst?.ruc) {
    pdf.text(`RUC: ${inst.ruc}`, centro, y, { align: 'center' })
    y += 3.8
  }
  if (inst?.direccion) {
    const lineasDir = pdf.splitTextToSize(inst.direccion, 68) as string[]
    pdf.text(lineasDir, centro, y, { align: 'center' })
    y += lineasDir.length * 3.6
  }
  if (inst?.telefono) {
    pdf.text(`Tel.: ${inst.telefono}`, centro, y, { align: 'center' })
    y += 3.8
  }

  const separador = () => {
    pdf.setDrawColor(0, 0, 0)
    pdf.setLineWidth(0.15)
    pdf.line(margen, y, derecha, y)
    y += 4.5
  }

  y += 1
  separador()

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(8)
  pdf.text(etiquetaTipoDocumento(c.tipo_documento), centro, y, { align: 'center' })
  y += 4.5
  pdf.setFontSize(10)
  pdf.text(numeroComprobante(c), centro, y, { align: 'center' })
  y += 4.5
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(7)
  pdf.text(`Fecha de emisión: ${formatDateTime(c.fecha_emision)}`, centro, y, { align: 'center' })
  y += 4

  separador()

  const dato = (etiqueta: string, valor: string) => {
    pdf.setFont('helvetica', 'bold')
    pdf.text(`${etiqueta}:`, margen, y)
    pdf.setFont('helvetica', 'normal')
    const lineas = pdf.splitTextToSize(valor, 50) as string[]
    pdf.text(lineas, margen + 15, y)
    y += Math.max(3.8, lineas.length * 3.6)
  }
  dato('Alumno', nombreEstudiante(doc))
  if (est?.dni) dato('DNI', est.dni)
  if (est?.codigo_estudiante) dato('Código', est.codigo_estudiante)
  if (doc.pago.medio_pago) dato('Medio pago', doc.pago.medio_pago)
  if (doc.pago.numero_operacion) dato('N° operación', doc.pago.numero_operacion)
  y += 1.5

  separador()

  pdf.setFontSize(7)
  for (const detalle of doc.detalles) {
    pdf.setFont('helvetica', 'normal')
    const lineas = pdf.splitTextToSize(detalle.descripcion || 'Pago', 46) as string[]
    pdf.text(lineas, margen, y)
    pdf.text(monto(detalle.importe, moneda), derecha, y, { align: 'right' })
    y += lineas.length * 3.6
    pdf.setFontSize(6.8)
    pdf.setTextColor(60, 60, 60)
    pdf.text(
      `${Number(detalle.cantidad || 0)} x ${monto(detalle.precio_unitario, moneda)}`,
      margen,
      y,
    )
    y += 4.2
    pdf.setTextColor(0, 0, 0)
    pdf.setFontSize(7)
  }

  separador()

  const fila = (etiqueta: string, valor: string, bold = false) => {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal')
    pdf.setFontSize(bold ? 9.5 : 7.5)
    pdf.text(etiqueta, margen, y)
    pdf.text(valor, derecha, y, { align: 'right' })
    y += bold ? 5 : 4
  }
  fila('Subtotal', monto(c.subtotal, moneda))
  if (Number(c.descuento) > 0) fila('Descuento', monto(c.descuento, moneda))
  fila('TOTAL', monto(c.total, moneda), true)
  y += 1

  if (observacion) {
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(6.8)
    const lineasObs = pdf.splitTextToSize(`Obs.: ${observacion}`, 68) as string[]
    pdf.text(lineasObs, margen, y)
    y += lineasObs.length * 3.4 + 1
  }

  separador()
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(6.8)
  pdf.text('Representación impresa del', centro, y, { align: 'center' })
  y += 3.4
  pdf.text('comprobante electrónico', centro, y, { align: 'center' })
  y += 3.4
  pdf.text('Gracias por su pago', centro, y, { align: 'center' })

  return pdf
}

export function descargarComprobantePdf(doc: PagoComprobanteData, formato: FormatoComprobante): void {
  if (!doc.comprobante) return
  const pdf = formato === 'ticket' ? construirPdfTicket(doc) : construirPdfHoja(doc)
  pdf.save(nombreArchivo(doc))
}
