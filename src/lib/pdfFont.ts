import type { jsPDF as JsPDFDocument } from 'jspdf'

const FAMILIES = {
  IBMPlexSans: {
    normal: 'IBMPlexSans-Regular.ttf',
    bold: 'IBMPlexSans-Bold.ttf',
  },
  SourceSerif4: {
    normal: 'SourceSerif4-Regular.ttf',
    bold: 'SourceSerif4-Bold.ttf',
  },
} as const

export type PdfFontFamily = keyof typeof FAMILIES
type FontStyle = 'normal' | 'bold'
type FontData = Record<FontStyle, string>

const fontDataPromises: Partial<Record<PdfFontFamily, Promise<FontData>>> = {}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize))
  }

  return btoa(binary)
}

async function fetchFont(file: string): Promise<string> {
  const response = await fetch(`/fonts/${file}`)
  if (!response.ok) throw new Error('No se pudo cargar la tipografía del documento.')
  return toBase64(await response.arrayBuffer())
}

function loadFontData(family: PdfFontFamily): Promise<FontData> {
  const files = FAMILIES[family]
  fontDataPromises[family] ??= Promise.all([fetchFont(files.normal), fetchFont(files.bold)]).then(
    ([normal, bold]) => ({ normal, bold }),
  )
  return fontDataPromises[family]
}

/** Registra la familia elegida en cada documento y reutiliza los archivos entre exportaciones. */
export async function preparePdfFont(
  doc: JsPDFDocument,
  family: PdfFontFamily = 'IBMPlexSans',
): Promise<void> {
  const files = FAMILIES[family]
  const fonts = await loadFontData(family)

  for (const style of ['normal', 'bold'] as const) {
    doc.addFileToVFS(files[style], fonts[style])
    doc.addFont(files[style], family, style)
  }

  doc.setFont(family, 'normal')
}

export function setPdfFont(
  doc: JsPDFDocument,
  bold = false,
  family: PdfFontFamily = 'IBMPlexSans',
): void {
  doc.setFont(family, bold ? 'bold' : 'normal')
}
