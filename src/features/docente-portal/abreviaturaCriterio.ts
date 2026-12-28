const STOPWORDS = new Set([
  'A', 'AL', 'ALGO', 'ANTE', 'BAJO', 'COMO', 'CON', 'CONTRA', 'DE', 'DEL',
  'DESDE', 'DURANTE', 'E', 'EL', 'EN', 'ENTRE', 'ES', 'ESA', 'ESAS', 'ESE',
  'ESO', 'ESOS', 'HACIA', 'HASTA', 'LA', 'LAS', 'LE', 'LES', 'LO', 'LOS',
  'MAS', 'MI', 'MIS', 'MUY', 'NO', 'O', 'PARA', 'PERO', 'POR', 'QUE', 'SE',
  'SEGUN', 'SIN', 'SOBRE', 'SU', 'SUS', 'TAMBIEN', 'TU', 'TUS', 'U', 'UN',
  'UNA', 'UNAS', 'UNOS', 'Y', 'YA',
])

function palabrasSignificativas(nombre: string): string[] {
  const texto = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim()
  if (!texto) return []

  const palabras = texto.split(/\s+/)
  const conLetras = palabras.filter((palabra) => /[A-Z]/.test(palabra))
  const significativas = conLetras.filter(
    (palabra) => palabra.length >= 2 && !STOPWORDS.has(palabra),
  )

  return significativas.length > 0 ? significativas : conLetras
}

/**
 * Abreviatura automática legible a partir del nombre del criterio:
 * una sola palabra → sus primeras letras; dos o tres palabras → iniciales;
 * nombres largos → versión corta de la primera palabra clave.
 */
export function generarAbreviaturaCriterio(nombre: string): string {
  const significativas = palabrasSignificativas(nombre)
  if (significativas.length === 0) return 'CRIT'
  if (significativas.length === 1) return significativas[0].slice(0, 3)

  const iniciales = (limite: number) =>
    significativas
      .slice(0, limite)
      .map((palabra) => palabra[0])
      .join('')

  if (significativas.length === 2) return iniciales(2)
  if (significativas.length === 3) return iniciales(3)

  return significativas[0].slice(0, 4)
}
