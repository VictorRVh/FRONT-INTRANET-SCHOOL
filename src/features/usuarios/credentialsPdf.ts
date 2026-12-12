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
  const doc = new jsPDF()

  doc.setFillColor(24, 24, 27)
  doc.rect(0, 0, 210, 36, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('CRAMER', 16, 16)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('Credenciales de acceso', 16, 26)

  doc.setTextColor(24, 24, 27)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Datos del usuario', 16, 52)

  const rows: Array<[string, string]> = [
    ['Nombre', `${data.nombres} ${data.apellidos}`.trim()],
    ['DNI', data.dni ?? '—'],
    ['Correo', data.email ?? '—'],
    ['Rol', data.rolNombre],
    ['Contraseña', data.password],
    ['Fecha', new Date().toLocaleDateString('es-PE')],
  ]

  let y = 64
  doc.setFontSize(10)
  for (const [label, value] of rows) {
    doc.setFont('helvetica', 'bold')
    doc.text(label, 16, y)
    doc.setFont('helvetica', 'normal')
    doc.text(value, 60, y)
    y += 10
  }

  doc.setDrawColor(228, 228, 231)
  doc.line(16, y + 4, 194, y + 4)
  doc.setFontSize(9)
  doc.setTextColor(113, 113, 122)
  doc.text('Guarda este documento en un lugar seguro. Podrás cambiar la contraseña después del primer ingreso.', 16, y + 14)

  const safeId = (data.dni || 'usuario').replace(/[^\w-]+/g, '_')
  doc.save(`cramer-credenciales-${safeId}.pdf`)
}
