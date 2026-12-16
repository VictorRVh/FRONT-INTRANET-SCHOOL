# Documentos formales — Redacción y maquetación institucional

> **Estado:** vigente · **Versión:** 1.0 · **Fecha:** 2026-12-15  
> **Ámbito exclusivo:** contratos, políticas, consentimientos, acuerdos, instrumentos institucionales y documentos técnicos destinados a impresión o PDF.  
> **No aplica a:** pantallas web, Tailwind, componentes React, dashboards ni especificaciones UX.  
> **Autoridad:** para documentos, esta memoria prevalece sobre las reglas visuales web. La ley vigente y la revisión legal de Cramer prevalecen sobre cualquier regla editorial.

## 1. Redacción institucional

- Aplicar economía verbal: cada palabra debe cumplir una función. Eliminar relleno, repeticiones, adjetivos promocionales y advertencias toscas.
- Usar tono formal, claro, respetuoso y preciso. Evitar mayúsculas agresivas, lenguaje imperativo innecesario y referencias internacionales sin fuente o aplicabilidad demostrada.
- **Prohibidos los paréntesis aclaratorios en las cláusulas.** Integrar la precisión en la oración o crear un inciso propio.
- Organizar el contenido en cláusulas, numerales `1.1.`, `1.2.` e incisos `a.`, `b.`. No mezclar sistemas de numeración.
- Integrar las citas legales en prosa: «de conformidad con la Ley N° 29733, Ley de Protección de Datos Personales, y su Reglamento aprobado mediante Decreto Supremo N° 016-2024-JUS».
- Citar únicamente normas verificadas, vigentes y aplicables. La maquetación es una decisión editorial institucional, no se presenta como una obligación impuesta por MINEDU, Indecopi o la ANPD.
- Los textos jurídicos requieren aprobación institucional o legal antes de publicarse. La IA no inventa cláusulas, plazos, bases legales, obligaciones ni garantías.

## 2. Datos, membrete y espacios de escritura

- No usar tablas tipo Excel ni cabeceras con bordes cerrados para repetir datos de identidad.
- El membrete presenta institución, RUC y domicilio en una composición limpia. La primera cláusula desarrolla la identificación jurídica necesaria en prosa.
- No repetir el mismo dato en tablas, resúmenes y cláusulas salvo exigencia documental.
- **Prohibidos** los guiones bajos `____` y los guiones vacíos `—` como sustitutos de datos dentro de párrafos.
- Un dato ausente se resuelve antes de emitir el documento. Si una omisión está permitida, se redacta de forma explícita y sin ambigüedad.
- Las líneas continuas para escritura manuscrita solo aparecen en los campos de lugar, fecha y firmas previstos al cierre. Nunca como adorno ni dentro de las cláusulas.

## 3. Formato A4 y grilla documental [IMPORTANTE]

- Hoja **A4 de 210 × 297 mm**.
- Mantener centro óptico: el margen inferior es mayor que el superior. Prohibida la distribución `1:1:1:1`.
- Margen inferior: **22–25 mm**. El margen superior se define por plantilla y siempre será menor.
- Grilla horizontal asimétrica:

```text
16 mm │ 44 mm │ 6 mm │ 61 mm │ 6 mm │ 61 mm │ 16 mm
margen│títulos│medianil│ módulo de lectura │medianil│ módulo de lectura │margen
```

- Los dos módulos derechos pueden formar una **zona única de lectura de 128 mm**, incluidos sus medianiles. El cuerpo continuo usa esa zona completa para conservar aproximadamente 60–75 caracteres por línea; no lo divide en dos columnas estrechas.
- La columna de 44 mm contiene títulos de cláusula y metadatos. La lectura principal ocupa los módulos derechos.
- No añadir columnas, cajas ni medidas intermedias por documento. La estructura se repite en toda la familia documental.

## 4. Tipografía y composición del texto

- Una sola familia por documento:
  - Jurídico/formal: **Charter**, **Source Serif** o **Baskerville**, elegida una vez por la familia documental y con licencia verificada. Cramer adopta **Source Serif 4** para el consentimiento de datos personales.
  - Técnico/operativo: **IBM Plex Sans**, adoptado para las credenciales de acceso actuales.
- No mezclar familias ni sustituir por Times New Roman o Arial.
- Máximo dos tamaños dominantes en proporción `1:2`: **10 pt cuerpo** y **20 pt título principal**.
- Títulos de cláusula, subtítulos, numeración y metadatos mantienen **10 pt** y se diferencian por negrita y espacio, nunca por nuevos tamaños.
- Interlineado entre **1.28 y 1.35**.
- Alineación estricta a la izquierda. Prohibido justificar artificialmente, centrar el cuerpo o comprimir el tracking.
- Controlar líneas viudas, huérfanas y particiones de títulos. Las cifras conservan formato coherente con el idioma y la norma aplicable.

## 5. Silencio visual y líneas permitidas

- Separar cláusulas mediante espacio en blanco, con **14 pt de aire superior** y títulos en la columna izquierda.
- Prohibidas las líneas entre cada cláusula, cajas pesadas, bordes de tabla y adornos que compitan con el contenido.
- Usar únicamente **dos líneas principales de 2 pt**:
  1. Debajo del membrete para anclar el encabezado.
  2. Encima del bloque de cierre y firmas.
- Las líneas de escritura manuscrita permitidas en §2 son locales del bloque de firma, no divisores adicionales.
- El texto relacionado con una línea queda más próximo a ella que a los bloques anteriores. Nunca flota a igual distancia entre dos zonas.

## 6. Elementos indivisibles y cierre

- Las casillas `☐ Sí / ☐ No`, su pregunta y sus opciones forman una unidad indivisible.
- Lugar, fecha, declaración final, líneas y rótulos de firma forman un bloque indivisible.
- En LaTeX usar contenedores `minipage`. En generación PDF usar la técnica equivalente del motor; una regla web `break-inside` solo se considera si el documento se produce desde una plantilla HTML de impresión.
- Si el bloque no cabe, se traslada completo a la página siguiente. No dejar una firma o una opción aislada.
- La numeración de página y los metadatos finales no invaden el bloque de firma ni reducen el margen inferior.

## 7. Base normativa y precisión de citas

- **Ley N° 29733 y D.S. N° 016-2024-JUS:** protección y tratamiento de datos personales. El Reglamento está vigente desde el 31 de marzo de 2025.
- **Código Civil, artículo 143:** regula **libertad de forma del acto jurídico**. No constituye por sí mismo una regla de legibilidad o transparencia y no debe citarse con ese alcance.
- **Código Civil, artículo 1362:** negociación, celebración y ejecución contractual según buena fe y común intención de las partes, cuando resulte aplicable.
- **Ley N° 29571, Código de Protección y Defensa del Consumidor:** sustenta información veraz, oportuna, accesible y comprensible en relaciones de consumo.
- Las reglas A4, grilla, escala tipográfica y líneas son **decisiones editoriales de Cramer**, no mandatos de esas normas.

Fuentes oficiales de control: [Código Civil actualizado](https://diariooficial.elperuano.pe/Normas/obtenerDocumento?idNorma=60), [Reglamento de la Ley de Protección de Datos Personales](https://www.gob.pe/institucion/anpd/normas-legales/6554453-n-016-2024-jus) y normativa oficial de Indecopi aplicable.

## 8. Secuencia obligatoria de la plantilla

```text
Membrete limpio
Línea principal de anclaje
Título del documento
Identificación del expediente cuando corresponda
Cláusula Primera: identidad, objeto y marco aplicable
Cláusulas siguientes: numeración coherente
Declaración final cuando corresponda
Línea principal de cierre
Lugar, fecha y firmas en bloque indivisible
Numeración de página
```

## 9. Checklist de emisión

- [ ] Una sola familia tipográfica y como máximo dos tamaños.
- [ ] A4, centro óptico y grilla asimétrica respetados.
- [ ] Texto a la izquierda, interlineado y longitud de línea legibles.
- [ ] Sin paréntesis aclaratorios, tablas redundantes ni guiones vacíos.
- [ ] Solo dos líneas principales y ninguna división entre cláusulas.
- [ ] Citas legales verificadas con alcance correcto; artículo 143 no se usa como regla de legibilidad.
- [ ] Casillas y firmas no se parten entre páginas.
- [ ] Datos completos, revisión institucional y PDF final inspeccionado visualmente.
