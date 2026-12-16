import type { jsPDF as JsPDFDocument } from 'jspdf'

/** Grilla documental A4 compartida; las pantallas web no consumen estos valores. */
export const PDF_LAYOUT = {
  margin: 16,
  titleWidth: 44,
  gutter: 6,
  bodyX: 66,
  bodyWidth: 128,
  top: 16,
  bottom: 24,
  bodySize: 10,
  titleSize: 20,
  mainLineWidth: 0.71,
  leading: 1.3,
}

export const PDF_PAGE_END = 297 - PDF_LAYOUT.bottom

export function pdfLineHeight(size: number = PDF_LAYOUT.bodySize): number {
  return size * PDF_LAYOUT.leading * 0.352777778
}

export function drawPdfMainLine(doc: JsPDFDocument, y: number): void {
  doc.setDrawColor(19, 19, 19)
  doc.setLineWidth(PDF_LAYOUT.mainLineWidth)
  doc.line(PDF_LAYOUT.margin, y, PDF_LAYOUT.bodyX + PDF_LAYOUT.bodyWidth, y)
}
