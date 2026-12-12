import type { jsPDF as JsPDFDocument } from 'jspdf'

export interface Credenciales {
  usuario: string
  password: string
  apoderado: string
  dni: string
}

const URL_BASE = typeof window !== 'undefined' ? window.location.origin : ''

function linea(doc: JsPDFDocument, y: number, texto: string, opciones: { bold?: boolean; size?: number } = {}) {
  doc.setFont('helvetica', opciones.bold ? 'bold' : 'normal')
  doc.setFontSize(opciones.size ?? 11)
  const lineas = doc.splitTextToSize(texto, 180) as string[]
  for (const linea of lineas) {
    doc.text(linea, 15, y)
    y += 5.5
  }
  return y
}

export async function abrirCredencialesPdf(credenciales: Credenciales): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF()

  doc.setFillColor(24, 24, 27)
  doc.rect(0, 0, 210, 26, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text('Cuenta de Preinscripción en línea', 15, 12)

  doc.setTextColor(24, 24, 27)
  let y = 36

  y = linea(doc, y, '1. DATOS DE LA CUENTA', { bold: true, size: 12 })
  y += 2
  y = linea(doc, y, `Apoderado: ${credenciales.apoderado}`)
  y = linea(doc, y, `DNI: ${credenciales.dni}`)
  y = linea(doc, y, `Usuario (para iniciar sesión): ${credenciales.usuario}`)
  y = linea(doc, y, `Contraseña inicial: ${credenciales.password}`, { bold: true })
  y = linea(doc, y, 'Rol: Apoderado')
  y += 4

  y = linea(doc, y, '2. ¿DÓNDE INGRESAR?', { bold: true, size: 12 })
  y += 2
  y = linea(doc, y, `Dirección del sistema: ${URL_BASE}`)
  y = linea(doc, y, 'Ingrese con "Correo o DNI" + la contraseña indicada arriba.')
  y = linea(doc, y, 'En el primer ingreso se le pedirá cambiar la contraseña.')
  y = linea(doc, y, 'Sección del apoderado: menú "Mis Preinscripciones" del panel Académico.')
  y += 4

  y = linea(doc, y, '3. ¿PARA QUÉ SIRVE?', { bold: true, size: 12 })
  y += 2
  y = linea(doc, y, 'Permite al apoderado completar él mismo la ficha de preregistro de su hijo')
  y = linea(doc, y, '(datos personales y ficha socioeconómica), aceptando el consentimiento,')
  y = linea(doc, y, 'y enviarla a la institución. Así se divide la carga de trabajo con la secretaría.')
  y += 4

  y = linea(doc, y, '4. PROCESO PASO A PASO', { bold: true, size: 12 })
  y += 2
  y = linea(doc, y, '1) Inicie sesión con su usuario y contraseña.')
  y = linea(doc, y, '2) En "Mis Preinscripciones" abra la ficha de su hijo.')
  y = linea(doc, y, '3) Complete todos los datos obligatorios y la ficha socioeconómica.')
  y = linea(doc, y, '4) Marque el consentimiento y pulse "Enviar preregistro".')
  y = linea(doc, y, '5) Acuda a la institución con el comprobante de pago (voucher).')
  y = linea(doc, y, '6) La secretaría revisa y acepta la solicitud; recibirá una notificación.')
  y = linea(doc, y, '7) Para matricular, ingrese a Matrículas y busque a su hijo por DNI.')
  y += 4

  y = linea(doc, y, '5. IMPORTANTE', { bold: true, size: 12 })
  y += 2
  y = linea(doc, y, '- No comparta su contraseña; es personal e intransferible.')
  y = linea(doc, y, '- Con una sola cuenta puede gestionar todos sus hijos (sin cuentas nuevas).')
  y = linea(doc, y, '- El pago se realiza de forma presencial; el sistema no procesa pagos.')
  y = linea(doc, y, '- Ante dudas, acuda a la secretaría de la institución.')

  const url = URL.createObjectURL(doc.output('blob'))
  window.open(url, '_blank')
}
