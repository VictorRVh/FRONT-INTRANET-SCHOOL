import { preparePdfFont, setPdfFont } from '@/lib/pdfFont'
import { PDF_LAYOUT, PDF_PAGE_END, drawPdfMainLine, pdfLineHeight } from '@/lib/pdfLayout'

interface CredentialsData {
  nombres: string
  apellidos: string
  dni?: string | null
  email?: string | null
  password: string
  rolNombre: string
}

export async function downloadCredentialsPdf(data: CredentialsData): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  await preparePdfFont(doc)

  doc.setTextColor(19, 19, 19)
  setPdfFont(doc, true)
  doc.setFontSize(PDF_LAYOUT.titleSize)
  doc.text('CRAMER', PDF_LAYOUT.bodyX, PDF_LAYOUT.top + 4)

  setPdfFont(doc)
  doc.setFontSize(PDF_LAYOUT.bodySize)
  doc.text('Credenciales de acceso', PDF_LAYOUT.bodyX, PDF_LAYOUT.top + 12)
  drawPdfMainLine(doc, PDF_LAYOUT.top + 18)

  let y = PDF_LAYOUT.top + 30
  setPdfFont(doc, true)
  doc.text('Datos del usuario', PDF_LAYOUT.margin, y)

  const rows: Array<[string, string]> = [
    ['Nombre', `${data.nombres} ${data.apellidos}`.trim()],
    ['DNI', data.dni?.trim() || 'No registrado'],
    ['Correo', data.email?.trim() || 'No registrado'],
    ['Rol', data.rolNombre],
    ['Contraseña inicial', data.password],
    ['Fecha de emisión', new Date().toLocaleDateString('es-PE')],
  ]

  y += pdfLineHeight() + 2
  for (const [label, value] of rows) {
    setPdfFont(doc, true)
    doc.text(label, PDF_LAYOUT.margin, y)
    setPdfFont(doc)
    const lines = doc.splitTextToSize(value, PDF_LAYOUT.bodyWidth) as string[]
    doc.text(lines, PDF_LAYOUT.bodyX, y)
    y += pdfLineHeight() * lines.length + 2
  }

  y = Math.min(y + 8, PDF_PAGE_END - 28)
  drawPdfMainLine(doc, y)
  y += pdfLineHeight() + 2
  setPdfFont(doc, true)
  doc.text('Condiciones de uso', PDF_LAYOUT.margin, y)
  setPdfFont(doc)
  const note =
    'La contraseña inicial es personal e intransferible. El sistema solicitará su actualización en el primer ingreso.'
  doc.text(doc.splitTextToSize(note, PDF_LAYOUT.bodyWidth), PDF_LAYOUT.bodyX, y)

  const safeId = (data.dni || 'usuario').replace(/[^\w-]+/g, '_')
  doc.save(`cramer-credenciales-${safeId}.pdf`)
}
