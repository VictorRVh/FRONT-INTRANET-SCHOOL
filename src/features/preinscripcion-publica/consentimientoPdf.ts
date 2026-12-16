import type { jsPDF as JsPDFDocument } from 'jspdf'
import { http } from '@/lib/http'
import { preparePdfFont, setPdfFont } from '@/lib/pdfFont'
import { PDF_LAYOUT, PDF_PAGE_END, drawPdfMainLine, pdfLineHeight } from '@/lib/pdfLayout'
import type { Envelope } from '@/lib/types'

/**
 * Modelo de consentimiento (Ley N° 29733 y DS N° 016-2024-JUS), paso 5 del
 * flujo público. Plantilla formal A4 con Source Serif, grilla asimétrica,
 * membrete institucional y cierre indivisible.
 * Texto legal institucional: no editar sin pasar por el abogado.
 */

interface DatosInstitucion {
  nombre: string | null
  ruc: string | null
  direccion: string | null
  correo: string | null
}

export interface DatosConsentimiento {
  estudiante: string
  dniEstudiante: string
  apoderado: string
  dniApoderado: string
}

const FUENTE = 'SourceSerif4' as const

function fuente(doc: JsPDFDocument, negrita = false): void {
  setPdfFont(doc, negrita, FUENTE)
}

function requerido(valor: string | null | undefined, campo: string): string {
  const texto = valor?.trim()
  if (!texto) throw new Error(`No se puede emitir el consentimiento: falta ${campo}.`)
  return texto
}

async function datosInstitucion(): Promise<DatosInstitucion> {
  try {
    const { data } = await http.post<Envelope<DatosInstitucion>>(
      '/preinscripcion/datos-institucion',
      {},
    )
    return data.data ?? { nombre: null, ruc: null, direccion: null, correo: null }
  } catch {
    return { nombre: null, ruc: null, direccion: null, correo: null }
  }
}

interface Bloque {
  texto?: string
  regla?: boolean
  negrita?: boolean
  /** Título de cláusula en la columna izquierda. */
  titulo?: boolean
  /** Título principal del documento. */
  principal?: boolean
  sangria?: number
  espacio?: number
  /** Bloque final de firma (se mantiene en una sola página). */
  firma?: boolean
}

function bloques(institucion: DatosInstitucion, datos: DatosConsentimiento): Bloque[] {
  const nombre = institucion.nombre?.trim() || 'Cramer'
  const ruc = institucion.ruc?.trim() ?? ''
  const direccion = institucion.direccion?.trim() ?? ''
  const correo = institucion.correo?.trim() ?? ''
  const estudiante = requerido(datos.estudiante, 'el nombre del estudiante')
  const dniEstudiante = requerido(datos.dniEstudiante, 'el DNI del estudiante')
  const apoderado = datos.apoderado.trim()
  const dniApoderado = datos.dniApoderado.trim()
  const membrete = [nombre, ruc && `RUC ${ruc}`, direccion].filter(Boolean).join(' · ')
  const identificacion = [
    ruc && `identificada con Registro Único de Contribuyentes número ${ruc}`,
    direccion && `con domicilio legal en ${direccion}`,
  ]
    .filter(Boolean)
    .join(' y ')
  const sujeto = identificacion ? `${nombre}, ${identificacion},` : `${nombre},`
  const declarante = apoderado
    ? `yo, ${apoderado}${dniApoderado ? `, identificado con Documento Nacional de Identidad número ${dniApoderado}` : ''}, `
    : ''

  return [
    { texto: membrete, espacio: 2 },
    { regla: true, espacio: 12 },
    {
      texto: 'Política de datos personales',
      negrita: true,
      principal: true,
      espacio: 3,
    },
    { texto: `Estudiante: ${estudiante} · DNI: ${dniEstudiante}`, espacio: 2 },

    { texto: 'Cláusula Primera. Identidad del Responsable y Marco Normativo', titulo: true, negrita: true },
    {
      texto: `**1.1.** La Institución Educativa ${sujeto} en adelante denominada la Institución, actúa en calidad de titular del banco de datos personales denominado Estudiantes y Familias.`,
    },
    {
      texto: '**1.2.** El presente instrumento regula la recopilación, el almacenamiento, el resguardo y el uso de la información proporcionada por el padre, madre o apoderado legal durante el proceso de admisión, matrícula y permanencia escolar, de conformidad con la Ley N° 29733, Ley de Protección de Datos Personales, su Reglamento aprobado mediante Decreto Supremo N° 016-2024-JUS, y las demás disposiciones peruanas aplicables.',
      espacio: 4,
    },

    { texto: 'Cláusula Segunda. Alcance de la Información y Principio de Minimización', titulo: true, negrita: true },
    {
      texto: '**2.1.** La Institución se compromete a solicitar exclusivamente la información estrictamente necesaria para garantizar el derecho a la educación, la integridad física del estudiante y el cumplimiento de las disposiciones emitidas por el Ministerio de Educación.',
    },
    { texto: '**2.2.** La información tratada comprende las siguientes categorías:' },
    {
      texto: '**a.** Datos de identificación y contacto del apoderado legal y del estudiante, tales como nombres completos, número de Documento Nacional de Identidad o Carné de Extranjería, domicilio habitual, teléfonos de contacto y correo electrónico.',
      sangria: 5,
    },
    {
      texto: '**b.** Información sociodemográfica y cultural del estudiante, específicamente lengua materna y autoidentificación étnica o cultural, recabada con el único propósito de atender la diversidad lingüística y cumplir con los registros estadísticos oficiales de Educación Básica Regular.',
      sangria: 5,
    },
    {
      texto: '**c.** Información sobre discapacidad del estudiante cuando corresponda, limitada a su tipo, grado y certificado, destinada exclusivamente a activar los apoyos y adaptaciones pedagógicos que requiera.',
      sangria: 5,
    },
    {
      texto: '**d.** Registros académicos, conductuales y administrativos generados durante la trayectoria escolar del estudiante dentro de la Institución.',
      sangria: 5,
      espacio: 4,
    },

    { texto: 'Cláusula Tercera. Finalidades del Tratamiento', titulo: true, negrita: true },
    {
      texto: '**3.1. Finalidades Inherentes al Servicio Educativo y al Cumplimiento Legal.** El tratamiento de la información descrita en la cláusula precedente resulta indispensable para la ejecución de la relación educativa y se destina a los siguientes fines:',
    },
    {
      texto: '**a.** Formalizar el proceso de matrícula, gestionar el historial académico, emitir certificados oficiales y administrar los aspectos económicos y de facturación derivados del servicio educativo.',
      sangria: 5,
    },
    {
      texto: '**b.** Efectuar el registro y reporte obligatorio ante el Ministerio de Educación a través del Sistema de Información de Apoyo a la Gestión de la Institución Educativa, la Unidad de Gestión Educativa Local correspondiente y demás autoridades públicas competentes.',
      sangria: 5,
    },
    {
      texto: '**c.** Mantener actualizada la plataforma tecnológica de gestión escolar bajo entornos digitales cifrados y controlados.',
      sangria: 5,
      espacio: 4,
    },

    { texto: 'Cláusula Cuarta. Garantías de Confidencialidad, No Comercialización y Seguridad', titulo: true, negrita: true },
    {
      texto: '**4.1. Prohibición de explotación comercial.** La Institución, en calidad de responsable del tratamiento, se compromete a no vender, alquilar, ceder ni utilizar con fines publicitarios o comerciales los datos personales de los estudiantes o de sus familias.',
    },
    {
      texto: '**4.2. Acceso Restringido por Nivel de Responsabilidad.** El acceso a la información dentro de la plataforma digital de la Institución se rige por el principio de necesidad estricta. La información de carácter médico, cultural o financiero se encuentra segmentada de modo que únicamente el personal directivo, de salud escolar o administrativo expresamente autorizado pueda consultarla conforme a sus funciones.',
    },
    {
      texto: '**4.3. Infraestructura y Resguardo Tecnológico.** Los datos son procesados a través de sistemas que incorporan protocolos de transmisión cifrada, control de acceso autenticado, registros de auditoría sobre visualizaciones o modificaciones y copias de seguridad protegidas. Cuando la Institución contrate proveedores de infraestructura tecnológica o desarrollo de software, estos quedarán contractualmente obligados a observar idéntico deber de reserva y prohibición de uso propio.',
      espacio: 4,
    },

    { texto: 'Cláusula Quinta. Conservación y Disposición Final', titulo: true, negrita: true },
    { texto: '**5.1.** La información personal se conservará de forma activa durante todo el período en que el estudiante mantenga vínculo con la Institución.' },
    {
      texto: '**5.2.** Concluida la relación educativa, los datos serán resguardados únicamente durante el plazo exigido por la normativa del Ministerio de Educación para la custodia de actas y certificados de estudio, así como por la legislación tributaria vigente. Vencidos dichos plazos legales, la información no sujeta a conservación histórica obligatoria será eliminada de manera segura o sometida a procesos irreversibles de anonimización estadística.',
      espacio: 4,
    },

    { texto: 'Cláusula Sexta. Derechos del Apoderado y Canales de Atención', titulo: true, negrita: true },
    {
      texto: '**6.1.** El apoderado legal conserva en todo momento el derecho de acceder a la información recopilada sobre su persona y sobre el menor bajo su tutela, solicitar la rectificación de datos inexactos o desactualizados, requerir su cancelación cuando haya cesado la finalidad que justificó su almacenamiento, oponerse a tratamientos específicos y revocar sin efecto retroactivo el consentimiento otorgado en la Cláusula Séptima.',
    },
    {
      texto: correo
        ? `**6.2.** Para ejercer cualquiera de estas prerrogativas de manera gratuita, el apoderado podrá presentar una solicitud escrita en la secretaría administrativa de la Institución o remitir una comunicación electrónica a la dirección ${correo}, la cual será atendida dentro de los plazos establecidos por la normativa nacional vigente.`
        : '**6.2.** Para ejercer cualquiera de estas prerrogativas de manera gratuita, el apoderado podrá presentar una solicitud escrita en la secretaría administrativa de la Institución, la cual será atendida dentro de los plazos establecidos por la normativa nacional vigente.',
      espacio: 4,
    },

    { texto: 'Cláusula Séptima. Suscripción y Consentimiento Informado', titulo: true, negrita: true },
    {
      texto: `En ejercicio de la patria potestad o representación legal acreditada del estudiante ${estudiante}, identificado con Documento Nacional de Identidad número ${dniEstudiante}, ${declarante}declaro haber leído íntegramente las cláusulas que anteceden, comprender el alcance de las finalidades descritas y otorgar mi consentimiento libre, previo, expreso e informado para el tratamiento de la información descrita en el presente documento.`,
      espacio: 4,
    },
    { firma: true },
  ]
}

// ---------------------------------------------------------------
// Composición: segmentos (**negrita** alterna, {{mm}} = raya de
// escritura), palabras con ancho y líneas a la izquierda.
// ---------------------------------------------------------------

interface Segmento {
  texto: string
  negrita: boolean
  /** Raya de escritura en milímetros (sustituye a los guiones bajos). */
  blanco?: number
}

/** Palabra completa (puede mezclar estilos) o un espacio. */
interface Palabra {
  trozos: Segmento[]
  ancho: number
  espacio: boolean
  blanco?: number
}

function medir(doc: JsPDFDocument, texto: string, negrita: boolean, size: number): number {
  fuente(doc, negrita)
  doc.setFontSize(size)
  return doc.getTextWidth(texto)
}

/** Divide el texto en segmentos según **negrita** y rayas {{mm}}. */
function segmentos(texto: string, base = false): Segmento[] {
  const salida: Segmento[] = []
  let negrita = base
  for (const trozo of texto.split(/(\*\*|\{\{\d+\}\})/)) {
    if (trozo === '**') {
      negrita = !negrita
      continue
    }
    const raya = /^\{\{(\d+)\}\}$/.exec(trozo)
    if (raya) {
      salida.push({ texto: '', negrita, blanco: Number(raya[1]) })
      continue
    }
    if (trozo !== '') salida.push({ texto: trozo, negrita })
  }
  return salida
}

/** Agrupa los segmentos en palabras con su ancho y espacios sueltos. */
function aPalabras(doc: JsPDFDocument, items: Segmento[], size: number): Palabra[] {
  const salida: Palabra[] = []
  let actual: Palabra = { trozos: [], ancho: 0, espacio: false }

  function cerrarPalabra() {
    if (actual.trozos.length > 0) salida.push(actual)
    actual = { trozos: [], ancho: 0, espacio: false }
  }

  for (const segmento of items) {
    if (segmento.blanco !== undefined) {
      cerrarPalabra()
      salida.push({
        trozos: [{ texto: '', negrita: segmento.negrita }],
        ancho: segmento.blanco,
        espacio: false,
        blanco: segmento.blanco,
      })
      continue
    }
    for (const parte of segmento.texto.split(/(\s+)/)) {
      if (parte === '') continue
      if (/^\s+$/.test(parte)) {
        cerrarPalabra()
        salida.push({
          trozos: [{ texto: parte, negrita: segmento.negrita }],
          ancho: medir(doc, parte, segmento.negrita, size),
          espacio: true,
        })
      } else {
        actual.trozos.push({ texto: parte, negrita: segmento.negrita })
        actual.ancho += medir(doc, parte, segmento.negrita, size)
      }
    }
  }
  cerrarPalabra()
  return salida
}

/** Reparte las palabras en líneas que caben en el ancho dado. */
function partirLineas(palabras: Palabra[], anchoMax: number): Palabra[][] {
  const lineas: Palabra[][] = []
  let linea: Palabra[] = []
  let ancho = 0
  let espacio: Palabra | null = null

  for (const palabra of palabras) {
    if (palabra.espacio) {
      if (linea.length === 0) continue
      espacio = palabra
      continue
    }
    const anchoEspacio = espacio ? espacio.ancho : 0
    if (linea.length > 0 && ancho + anchoEspacio + palabra.ancho > anchoMax) {
      lineas.push(linea)
      linea = []
      ancho = 0
      espacio = null
    } else if (espacio) {
      linea.push(espacio)
      ancho += espacio.ancho
      espacio = null
    }
    linea.push(palabra)
    ancho += palabra.ancho
  }
  if (linea.length > 0) lineas.push(linea)
  return lineas
}

/** Dibuja una línea alineada a la izquierda, sin expandir espacios. */
function dibujarLinea(
  doc: JsPDFDocument,
  linea: Palabra[],
  y: number,
  xInicial: number,
  size: number,
): void {
  let x = xInicial
  for (const palabra of linea) {
    if (palabra.blanco !== undefined) {
      doc.setDrawColor(19, 19, 19)
      doc.setLineWidth(0.25)
      doc.line(x, y + 1, x + palabra.blanco, y + 1)
      x += palabra.blanco
      continue
    }
    for (const trozo of palabra.trozos) {
      fuente(doc, trozo.negrita)
      doc.setFontSize(size)
      doc.text(trozo.texto, x, y)
      x += doc.getTextWidth(trozo.texto)
    }
  }
}

// ---------------------------------------------------------------
// Bloques especiales: bloque de firma (siempre en una sola página).
// ---------------------------------------------------------------

/** Lugar/fecha con rayas y dos firmas; no se parte entre páginas. */
function dibujarFirma(doc: JsPDFDocument, y: number): number {
  const size = PDF_LAYOUT.bodySize
  const paso = pdfLineHeight(size)

  if (y + 54 > PDF_PAGE_END) {
    doc.addPage()
    y = PDF_LAYOUT.top
  }

  drawPdfMainLine(doc, y)
  y += paso + 2
  doc.setTextColor(19, 19, 19)

  const oracion = 'Suscrito en la ciudad de {{35}}, el día {{8}} de {{25}} de {{14}}.'
  for (const linea of partirLineas(aPalabras(doc, segmentos(oracion), size), PDF_LAYOUT.bodyWidth)) {
    dibujarLinea(doc, linea, y, PDF_LAYOUT.bodyX, size)
    y += paso
  }
  y += 10

  const anchoFirma = 56
  const hueco = 16
  let x = PDF_LAYOUT.bodyX
  const firmas = ['Apoderado legal', 'Secretaría']
  const lineaY = y + 20

  for (const sub of firmas) {
    doc.setDrawColor(19, 19, 19)
    doc.setLineWidth(0.25)
    doc.line(x, lineaY, x + anchoFirma, lineaY)
    fuente(doc)
    doc.setFontSize(size)
    doc.text(sub, x, lineaY + 4)
    x += anchoFirma + hueco
  }

  return lineaY + 8
}

function dibujar(doc: JsPDFDocument, bloques: Bloque[]): void {
  let y = PDF_LAYOUT.top
  let finTituloPendiente = 0

  function saltoDePagina() {
    if (y > PDF_PAGE_END) {
      doc.addPage()
      y = PDF_LAYOUT.top
    }
  }

  for (const bloque of bloques) {
    if (bloque.regla) {
      saltoDePagina()
      drawPdfMainLine(doc, y)
      y += bloque.espacio ?? 4
      continue
    }
    if (bloque.firma) {
      y = dibujarFirma(doc, y)
      continue
    }

    const principal = Boolean(bloque.principal)
    const titulo = Boolean(bloque.titulo)
    const size = principal ? PDF_LAYOUT.titleSize : PDF_LAYOUT.bodySize
    const paso = pdfLineHeight(size)

    if (titulo) {
      if (y + 24 > PDF_PAGE_END) {
        doc.addPage()
        y = PDF_LAYOUT.top
      } else if (y > PDF_LAYOUT.top) {
        y += 14 * 0.352777778
      }

      fuente(doc, true)
      doc.setFontSize(size)
      doc.setTextColor(19, 19, 19)
      const tituloLineas = doc.splitTextToSize(bloque.texto ?? '', PDF_LAYOUT.titleWidth) as string[]
      doc.text(tituloLineas, PDF_LAYOUT.margin, y)
      finTituloPendiente = y + tituloLineas.length * paso
      continue
    }

    saltoDePagina()
    doc.setTextColor(19, 19, 19)
    const sangria = bloque.sangria ?? 0
    const anchoLinea = PDF_LAYOUT.bodyWidth - sangria
    const x = PDF_LAYOUT.bodyX + sangria
    const lineas = partirLineas(
      aPalabras(doc, segmentos(bloque.texto ?? '', principal || Boolean(bloque.negrita)), size),
      anchoLinea,
    )

    for (const linea of lineas) {
      saltoDePagina()
      dibujarLinea(doc, linea, y, x, size)
      y += paso
    }

    if (finTituloPendiente > 0) {
      y = Math.max(y, finTituloPendiente)
      finTituloPendiente = 0
    }
    y += bloque.espacio ?? 1.2
  }
}

function numerarPaginas(doc: JsPDFDocument): void {
  const paginas = doc.getNumberOfPages()
  for (let pagina = 1; pagina <= paginas; pagina++) {
    doc.setPage(pagina)
    doc.setTextColor(113, 113, 113)
    fuente(doc)
    doc.setFontSize(PDF_LAYOUT.bodySize)
    doc.text(`Página ${pagina} de ${paginas}`, PDF_LAYOUT.bodyX, PDF_PAGE_END + 8)
  }
}

/** Genera el PDF del consentimiento y lo abre en una pestaña nueva. */
export async function descargarConsentimientoPdf(datos: DatosConsentimiento): Promise<void> {
  const [institucion, { jsPDF }] = await Promise.all([datosInstitucion(), import('jspdf')])
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  await preparePdfFont(doc, FUENTE)

  dibujar(doc, bloques(institucion, datos))
  numerarPaginas(doc)

  const url = URL.createObjectURL(doc.output('blob'))
  window.open(url, '_blank')
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
