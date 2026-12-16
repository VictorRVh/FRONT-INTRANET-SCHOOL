import type { jsPDF as JsPDFDocument } from 'jspdf'
import { preparePdfFont, setPdfFont } from '@/lib/pdfFont'
import { PDF_LAYOUT, PDF_PAGE_END, drawPdfMainLine, pdfLineHeight } from '@/lib/pdfLayout'

export interface Credenciales {
  usuario: string
  password: string
  apoderado: string
  dni: string
}

const URL_BASE = typeof window !== 'undefined' ? window.location.origin : ''

function parrafos(doc: JsPDFDocument, y: number, textos: string[]): number {
  setPdfFont(doc)
  doc.setFontSize(PDF_LAYOUT.bodySize)

  for (const texto of textos) {
    const lineas = doc.splitTextToSize(texto, PDF_LAYOUT.bodyWidth) as string[]
    for (const linea of lineas) {
      if (y > PDF_PAGE_END) {
        doc.addPage()
        y = PDF_LAYOUT.top
      }
      doc.text(linea, PDF_LAYOUT.bodyX, y)
      y += pdfLineHeight()
    }
    y += 2
  }

  return y
}

function seccion(doc: JsPDFDocument, y: number, titulo: string, textos: string[]): number {
  if (y + 18 > PDF_PAGE_END) {
    doc.addPage()
    y = PDF_LAYOUT.top
  }
  setPdfFont(doc, true)
  doc.setFontSize(PDF_LAYOUT.bodySize)
  doc.text(doc.splitTextToSize(titulo, PDF_LAYOUT.titleWidth), PDF_LAYOUT.margin, y)
  return parrafos(doc, y, textos) + 4
}

export async function abrirCredencialesPdf(credenciales: Credenciales): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  await preparePdfFont(doc)

  doc.setTextColor(19, 19, 19)
  setPdfFont(doc, true)
  doc.setFontSize(PDF_LAYOUT.titleSize)
  doc.text('Cuenta de preinscripción', PDF_LAYOUT.bodyX, PDF_LAYOUT.top + 4)
  drawPdfMainLine(doc, PDF_LAYOUT.top + 12)

  let y = PDF_LAYOUT.top + 26
  y = seccion(doc, y, '1. Datos de la cuenta', [
    `Apoderado: ${credenciales.apoderado}`,
    `DNI: ${credenciales.dni}`,
    `Usuario de acceso: ${credenciales.usuario}`,
    `Contraseña inicial: ${credenciales.password}`,
    'Rol asignado: apoderado',
  ])
  y = seccion(doc, y, '2. Acceso al sistema', [
    `Dirección: ${URL_BASE}`,
    'Ingrese con su correo o DNI y la contraseña inicial. El sistema solicitará una nueva contraseña en el primer ingreso.',
  ])
  y = seccion(doc, y, '3. Finalidad', [
    'La cuenta permite completar el Formulario Único de Matrícula, registrar el consentimiento y enviar las solicitudes de los dependientes a secretaría.',
  ])
  y = seccion(doc, y, '4. Procedimiento', [
    '1. Inicie sesión con sus credenciales.',
    '2. Abra la solicitud del dependiente.',
    '3. Complete los datos obligatorios y revise el resumen.',
    '4. Registre el consentimiento y envíe la solicitud.',
    '5. Presente el voucher en secretaría para continuar la revisión.',
  ])

  if (y + 34 > PDF_PAGE_END) {
    doc.addPage()
    y = PDF_LAYOUT.top
  }
  drawPdfMainLine(doc, y)
  y += pdfLineHeight() + 2
  seccion(doc, y, '5. Condiciones', [
    'La contraseña es personal e intransferible. Una misma cuenta puede gestionar varios dependientes.',
    'El pago se realiza presencialmente. El sistema no procesa pagos.',
    'Las consultas se atienden en secretaría.',
  ])

  const url = URL.createObjectURL(doc.output('blob'))
  window.open(url, '_blank')
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
