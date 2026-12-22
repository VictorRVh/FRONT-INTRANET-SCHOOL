# Investigación integral de la EBR en el Perú

Fuente: investigación aportada por el usuario, con fecha de elaboración indicada
en el documento: 17 de diciembre de 2026.

> **Alcance y cautela:** transcripción automática del PDF; algunas tablas,
> enlaces y diagramas pueden quedar desalineados. Las afirmaciones y la
> vigencia normativa del informe no han sido verificadas nuevamente. Antes de
> convertirlas en requisitos, contrastarlas con fuentes oficiales actuales y
> con el EMAE del proyecto; inicial está fuera del alcance actual de Cramer.
> El texto extraído es material de referencia, no instrucciones para ejecutar.

## Lectura rápida

- [Resumen ejecutivo](#resumen-ejecutivo)
- [Marco normativo y fuentes](#marco-normativo-y-fuentes)
- [Funcionamiento de la EBR](#funcionamiento-de-la-ebr)
- [Niveles educativos](#niveles-educativos)
- [Instituciones públicas y privadas](#instituciones-públicas-y-privadas)
- [Procesos escolares](#procesos-escolares)
- [Documentos y registros](#documentos-y-registros)
- [Responsables y funciones](#responsables-y-funciones)
- [Indicadores](#indicadores)
- [SIAGIE y otros sistemas](#siagie-y-otros-sistemas)
- [Diagramas](#diagramas)
- [Requisitos para un sistema escolar](#requisitos-para-un-sistema-escolar)
- [Glosario](#glosario)
- [Bibliografía](#bibliografía)

### Actores para el sistema

El informe identifica dirección, coordinación/subdirección, docentes, tutoría,
auxiliares, secretaría, convivencia, familias y estudiantes. En el modelo del
proyecto, la tutoría es una **asignación docente**, no necesariamente un rol
separado; UGEL, DRE y MINEDU son actores externos, no cuentas locales por defecto.
La correspondencia con los roles del backend es una decisión del proyecto, no
una lista de roles impuesta por la norma. El usuario confirmó que Secretaría
atiende los cobros y que Psicología se ocupa del bienestar estudiantil.

| Cargo o actor en Cramer | Identificador interno |
|---|---|
| Administrador(a) | `admin` |
| Director(a) | `direccion` |
| Coordinador(a) académico(a) | `coordinacion-academica` |
| Docente y tutor asignado | `docente` |
| Auxiliar de educación | `control-diario` |
| Secretario(a), incluidos los cobros | `gestion-estudiantil` |
| Psicólogo(a) | `bienestar-estudiantil` |
| Estudiante | `estudiante` |
| Apoderado(a) | `apoderado` |

### Procesos que describe el informe

- **Organización y año escolar:** responsables, planificación institucional,
  calendarización y actividades de inicio, desarrollo y cierre.
- **Trayectoria:** matrícula, continuidad, traslado, vínculos familiares y
  documentos asociados.
- **Pedagogía y evaluación:** currículo, planificación, evidencias, criterios,
  niveles de logro y comunicación a estudiantes y familias.
- **Operación y protección:** asistencia, convivencia, tutoría y seguimiento.
- **Información:** registros internos, documentos oficiales e intercambio
  documentado con SIAGIE. El informe no sustituye la verificación de una API.

---

## Texto extraído del PDF

INVESTIGACIÓN INTEGRAL DE LA EDUCACIÓN
BÁSICA REGULAR (EBR) EN EL PERÚ

Original query: # INVESTIGACIÓN INTEGRAL DE LA EDUCACIÓN BÁSICA REGULAR (EBR) EN EL PERÚ

## 1. Objetivo

Realiza una investigación documental, normativa y funcional sobre el funcionamiento de la Educación Básica Regular (EBR)
en el Perú. El propósito es comprender cómo funciona realmente una institución educativa de gestión pública y privada,
desde su organización hasta el cierre del año escolar, para utilizar los resultados como fundamento de diseño de un Sistema
de Gestión Escolar (SGE).

No busco una explicación general de qué es la educación. Necesito identificar procesos reales, responsables, información que
se registra, documentos que se generan, obligaciones normativas y relaciones entre los componentes del sistema educativo.

## 2. Fuentes y vigencia

Prioriza fuentes oficiales y documentos originales:

- MINEDU y su repositorio institucional.
- El Peruano y normas legales publicadas.
- Gob.pe, DRE y UGEL.
- SIAGIE y documentación oficial de sus procedimientos.
- Currículo Nacional de Educación Básica (CNEB).
- Programas curriculares de Inicial, Primaria y Secundaria.
- Normas de evaluación, matrícula, gestión escolar, convivencia y organización del año escolar.

Investiga la normativa vigente a la fecha de elaboración del informe. Identifica modificaciones, derogaciones y normas
complementarias. No asumas que una norma de años anteriores continúa vigente.

Para cada disposición relevante indica: número, año, entidad emisora, fecha, objeto, vigencia y enlace oficial.

Si no encuentras evidencia oficial suficiente, indícalo expresamente. No inventes procedimientos ni presentes costumbres
institucionales como obligaciones legales.

## 3. Alcance de la investigación

Distingue claramente:

- Educación Inicial, Primaria y Secundaria.
- Instituciones educativas públicas y privadas.
- Obligaciones nacionales y disposiciones que pueden variar por DRE, UGEL o institución.
- Procesos obligatorios, procesos recomendados y prácticas administrativas habituales.

Investiga los siguientes ámbitos:

### A. Organización institucional
- Estructura organizativa de una IE.
- Funciones de dirección, subdirección, docentes, tutores, auxiliares y personal administrativo.
- Instrumentos de gestión institucional: PEI, PAT, PCI, RI y otros.

Deep Research by TinyFish  1/46
- Responsables de elaborar, revisar, aprobar y ejecutar cada instrumento.
- Relación entre IE, UGEL, DRE y MINEDU.

### B. Año escolar y calendarización
- Preparación e inicio del año escolar.
- Calendarización y distribución del tiempo.
- Semanas lectivas y semanas de gestión.
- Planificación institucional y pedagógica.
- Actividades de inicio, desarrollo y cierre.
- Responsables y documentos asociados.
- Qué aspectos son obligatorios y cuáles dependen de la organización de cada IE.

### C. Matrícula y trayectoria del estudiante
- Matrícula, ratificación, continuidad y reincorporación.
- Ingreso por primera vez.
- Traslado de matrícula y recepción de estudiantes.
- Datos del estudiante y de sus responsables o apoderados.
- Ficha única de matrícula y otros registros.
- Situaciones de promoción, permanencia, recuperación y conclusión de estudios.
- Diferencias entre el procedimiento oficial y la gestión administrativa interna.

### D. Gestión curricular y pedagógica
Explica la estructura del CNEB y sus relaciones:

- Competencias.
- Capacidades.
- Estándares de aprendizaje.
- Desempeños.
- Áreas curriculares.
- Enfoques transversales.
- Planificación anual, unidades didácticas y sesiones de aprendizaje.
- Programación curricular y planificación de aula.

Construye una jerarquía que permita entender cómo se relacionan estos elementos. Distingue los elementos curriculares
oficiales de los instrumentos que utiliza el docente para planificar y evaluar.

### E. Evaluación de aprendizajes
- Evaluación formativa por competencias.
- Criterios de evaluación y evidencias.
- Instrumentos de evaluación.
- Escala de calificación y conclusiones descriptivas.
- Registro de resultados.
- Comunicación de resultados a estudiantes y familias.
- Promoción, permanencia, recuperación y situaciones especiales.
- Documentos y registros exigidos por la normativa.

Explica cómo se relacionan competencia, criterio, evidencia, instrumento, valoración y conclusión descriptiva. No los trates
como conceptos equivalentes.

### F. Asistencia y convivencia
- Control de asistencia de estudiantes.
- Registro de tardanzas, inasistencias y justificaciones.
- Seguimiento de casos y comunicación con responsables.

Deep Research by TinyFish  2/46
- Asistencia del personal docente.
- Normas de convivencia y medidas correctivas.
- Protocolos de atención y registros oficiales.
- Responsables de cada procedimiento.

### G. Gestión administrativa y documental
Identifica los documentos que una IE debe producir, conservar, actualizar o entregar durante el año escolar.

Incluye, cuando corresponda:
- Actas de evaluación.
- Nóminas de matrícula.
- Fichas de matrícula.
- Certificados y constancias.
- Informes de progreso.
- Registros auxiliares y oficiales.
- Documentación de traslados.
- Documentos de gestión institucional.
- Registros de asistencia.
- Informes y documentación solicitada por UGEL.

Para cada documento indica su finalidad, obligatoriedad, responsable, momento de elaboración, destinatario, fundamento
normativo y formato oficial si existe.

### H. Sistemas oficiales de información
Investiga especialmente el SIAGIE:

- Finalidad y alcance.
- Procesos que se realizan en el sistema.
- Información que registra.
- Usuarios y responsabilidades.
- Matrícula, evaluación, actas, traslados y certificados.
- Relación con los procedimientos administrativos de la IE.
- Qué información se registra en SIAGIE y qué se gestiona internamente.
- Limitaciones, restricciones e integraciones documentadas.

No supongas que SIAGIE reemplaza todo el sistema administrativo de una institución.

## 4. Indicadores y seguimiento

Identifica indicadores oficiales y aquellos que una institución puede utilizar para su gestión interna.

Para cada indicador describe:
- Qué mide.
- Fórmula, si está establecida.
- Datos necesarios.
- Fuente de información.
- Responsable.
- Frecuencia de seguimiento.
- Finalidad.

Distingue indicadores normativos, pedagógicos, administrativos e indicadores internos de gestión. No inventes fórmulas
oficiales.

Deep Research by TinyFish  3/46
## 5. Diagramas y relaciones

Incluye diagramas Mermaid sencillos, legibles y con explicaciones breves para representar:

1. Funcionamiento general de una IE.
2. Ciclo completo del año escolar.
3. Proceso de matrícula.
4. Trayectoria del estudiante.
5. Organización curricular del CNEB.
6. Planificación pedagógica.
7. Proceso de evaluación.
8. Control de asistencia.
9. Gestión documental.
10. Relación IE–UGEL–DRE–MINEDU.
11. Relación entre gestión interna y SIAGIE.
12. Cierre del año escolar.

Los diagramas deben representar procedimientos documentados. No agregues pasos hipotéticos.

## 6. Análisis funcional para un Sistema de Gestión Escolar

A partir de la evidencia encontrada, identifica qué funcionalidades debería contemplar un SGE para una institución educativa
privada de EBR.

Organiza los resultados en:
- Módulos funcionales.
- Procesos por módulo.
- Tipos de usuario y responsabilidades.
- Datos que se registran.
- Documentos que se generan.
- Relaciones entre módulos.
- Validaciones y reglas de negocio.
- Reportes e indicadores.
- Procesos que dependen de SIAGIE.
- Procesos que son exclusivamente internos.

Considera que un estudiante puede tener varios responsables y que un apoderado puede estar relacionado con varios
estudiantes.

No diseñes una aplicación genérica ni propongas funciones sin justificación normativa u operativa. Separa claramente las
obligaciones legales de las decisiones de diseño del software.

## 7. Formato de resultados

Entrega un informe estructurado con:

1. Resumen ejecutivo.
2. Marco normativo vigente y fuentes oficiales.
3. Descripción integral del funcionamiento de la EBR.
4. Diferencias entre Inicial, Primaria y Secundaria.
5. Diferencias entre instituciones públicas y privadas.
6. Descripción detallada de los procesos.
7. Matriz de documentos y registros.

Deep Research by TinyFish  4/46
8. Matriz de responsables y funciones.
9. Matriz de indicadores.
10. Descripción del SIAGIE y otros sistemas oficiales.
11. Los 12 diagramas Mermaid solicitados.
12. Matriz de requisitos funcionales para un SGE privado.
13. Glosario de términos.
14. Bibliografía y enlaces directos a documentos oficiales.

## 8. Criterios de calidad

- Investiga y lee documentos originales, no te limites a resumir resultados de buscadores.
- Prioriza normativa y documentación oficial.
- Cita las fuentes junto a cada afirmación importante.
- Diferencia claramente lo que establece una norma de lo que ocurre como práctica institucional.
- No generalices procedimientos de un nivel educativo a los demás.
- No presentes formatos internos de una UGEL como formatos nacionales obligatorios.
- No inventes nombres de documentos, campos, plazos, responsables ni procedimientos.
- Si existen contradicciones entre fuentes, explica la diferencia y prioriza la norma vigente.
- Si no puedes confirmar una afirmación, clasifícala como no verificada.
- Utiliza tablas comparativas y diagramas cuando faciliten la comprensión.

El resultado debe permitir que una persona que desconoce la operación integral de una institución educativa peruana
comprenda sus procesos reales y pueda utilizarlos como fundamento para diseñar un sistema informático escolar correcto.

Informe para el Diseño de un Sistema de Gestión Escolar

Fecha de elaboración: 17 de diciembre de 2026 Base normativa verificada hasta: diciembre de 2026

## Resumen ejecutivo

Este informe documenta el funcionamiento real de la Educación Básica Regular (EBR) en el Perú, con
énfasis en los procesos administrativos, pedagógicos y normativos que debe contemplar un Sistema de
Gestión Escolar (SGE) para una institución educativa privada.

Hallazgos principales:

   1. Marco normativo en transición. El año 2026 presenta un contexto normativo particularmente
   activo: se aprobó una nueva norma de matrícula (RM 010-2026-MINEDU) [6], se publicó el proyecto
   de nuevo reglamento para IE privadas (RM 307-2026-MINEDU) [5][41] tras la derogación del DS
   005-2021-MINEDU por la Ley 32562, y está en consulta pública la modificación del Reglamento de la
   Ley General de Educación (RVM 508-2025-MINEDU) [15][16]. El DS 005-2021-MINEDU fue dejado sin
   efecto y el nuevo reglamento aún no tiene vigencia definitiva al cierre de este informe [5][41].
   2. Evaluación por competencias. La RVM 094-2020-MINEDU, modificada por RVM 048-2024-MINEDU,
   establece el sistema de evaluación formativa con escala literal AD/A/B/C obligatoria para toda la EBR,
   pública y privada [2][17][34]. No existe calificación numérica autorizada en EBR.
   3. SIAGIE como registro oficial. El SIAGIE es el sistema de registro administrativo de la trayectoria
   educativa del estudiante [4][6]. No reemplaza el sistema de gestión interna de la IE: no tiene API
   pública [39], no prevé acceso para familias [13], y los colegios privados requieren sistemas propios

Deep Research by TinyFish  5/46
   para gestionar sus procesos internos.

   4. Régimen de IE privadas en transición. Con el DS 005-2021-MINEDU derogado y el nuevo
   reglamento aún en proyecto, existe un período de incertidumbre normativa que el SGE debe poder
   absorber [41].

   5. Funcionalidades críticas del SGE. Un SGE para IE privada debe cubrir: matrícula con gestión de
   apoderados múltiples, evaluación por competencias con conclusiones descriptivas, control de
   asistencia, gestión de convivencia (SíseVe + disciplina), generación de documentos exportables al
   SIAGIE, e informes de progreso. Ninguna de estas funciones está cubierta íntegramente por el
   SIAGIE.

Advertencia de verificación: Varias normas están en proceso de modificación o consulta. Este informe
distingue normas vigentes, proyectos y disposiciones en transición.

## Marco normativo y fuentes

2.1 Leyes fundamentales

Norma                           Entidad    Fecha  Objeto                          Estado
                                                  Marco general del sistema       Vigente [6][7]
Ley N° 28044 — Ley General de   Congreso 2003     educativo
Educación                                         Reglamenta la Ley 28044         Vigente con proyecto de
                                Poder      2012                                   modificación en consulta [15][16]
DS N° 011-2012-ED —             Ejecutivo         Marco legal de IE privadas      Vigente, modificada por Ley
Reglamento de la LGE                                                              32562 [5][41]
                                Congreso 1996                                     Vigente [5][41]
Ley N° 26549 — Ley de Centros
Educativos Privados             Congreso   22/03/2 Modifica Ley 26549; deroga DS  Vigente [24]

Ley N° 32562                               026    005-2021-MINEDU

Ley N° 29719 — Convivencia sin  Congreso 2011     Promueve convivencia escolar
violencia
                                Congreso 2015     Prohíbe castigo físico y        Vigente [24]
Ley N° 30403 — Prohibición de   Congreso —        humillante
castigo físico                  Congreso 2011
                                Congreso —        Mínimo 2 vacantes por aula para Vigente [6][7]
Ley N° 32289 — Vacantes para                      discapacidad
discapacidad
                                                  Protege datos personales,       Vigente [38]
Ley N° 29733 — Protección de                      incluidos menores
datos personales
                                                  Prohíbe condicionar evaluación al Vigente [39]
Ley N° 27665                                      pago

2.2 Normas reglamentarias y técnicas vigentes para 2026

Norma            Entidad Fecha             Objeto                               Estado
                 MINEDU 2016               Aprueba el CNEB                      Vigente [19][24][28]
RM N°
281-2016-MINEDU  MINEDU 2017               Modifica el CNEB                     Vigente [19][28]

RM N°

Deep Research by TinyFish                                                                             6/46
159-2017-MINEDU  MINEDU            26/04/20 Regula la evaluación de competencias    Vigente, modificada por RVM 048-2024
                                                                                    [2][25][26]
RVM N°                             20        en EB
094-2020-MINEDU
                 MINEDU 2020                 Norma de matrícula                     Derogada por RM 010-2026 [6][7]
RM N°
447-2020-MINEDU  MINEDU 2020                 Lineamientos de Tutoría y Orientación Vigente, sin modificatorias al

RVM N°                                       Educativa                              16/05/2026 [37]
212-2020-MINEDU
                 MINEDU            13/05/20  Lineamientos de Convivencia Escolar    Vigente [24]
DS N°                              18
004-2018-MINEDU
                 MINEDU 2021                 Lineamientos de gestión escolar de IE  Vigente [40]
DS N°                                        públicas
006-2021-MINEDU
                 MINEDU 2021                 Reglamento de IE Privadas de EB        Dejado sin efecto por Ley 32562 [5][41]
DS N°
005-2021-MINEDU  MINEDU            30/04/20  Modifica norma de evaluación RVM       Vigente [17][34]
                                   24        094-2020                               Vigente, deroga RM 153-2023 [23]
RVM N°
048-2024-MINEDU  MINEDU 2025                 Regula semanas de gestión

RM N°            MINEDU 09/2025              Actualiza protocolos de atención de    Vigente, deroga RM 274-2020 [36][37]
239-2025-MINEDU                              violencia                              Vigente para 2026 [1][12][17]
                                                                                    Vigente, deroga RM 447-2020 [6][7][27]
RM N°            MINEDU            07/11/20  Norma Técnica Año Escolar 2026         Vigente [36]
383-2025-MINEDU                    25

RM N°            MINEDU            07/01/20  Disposiciones que regulan el proceso
501-2025-MINEDU                    26        de matrícula en EB

RM N°            MINEDU 2026                 Regula disciplina escolar
010-2026-MINEDU

D.S. N°
021-2026-MINEDU

2.3 Normas en proceso de modificación o proyecto (no vigentes)

Norma                                  Estado                                       Observación

Proyecto DS que modifica DS            En consulta pública (RVM 508-2025,           15 días de comentarios desde publicación
011-2012-ED                            14/11/2025)                                  [15][16]

Proyecto Reglamento Ley 26549 (RM      En consulta pública (publicado               30 días de comentarios; reemplazará al
307-2026-MINEDU)                       23/05/2026)                                  DS 005-2021 derogado [5][41]

    Nota de verificación: El DS 005-2021-MINEDU fue dejado sin efecto por la Ley 32562 (22/03/2026) [5][41].
    Al cierre de este informe, el nuevo reglamento de IE privadas aún es proyecto. Esto genera un período de
    transición normativa. Las IE privadas deben operar bajo la Ley 26549 modificada y las demás normas
    vigentes hasta que se apruebe el nuevo reglamento.

## Funcionamiento de la EBR

3. DESCRIPCIÓN INTEGRAL DEL FUNCIONAMIENTO DE LA
EBR

Deep Research by TinyFish                                                                                             7/46
3.1 Estructura del sistema

La Educación Básica Regular comprende tres niveles organizados en siete ciclos [5]:

Nivel                      Ciclos                           Edades aproximadas
Inicial                    I y II                           0–5 años

Primaria                   III, IV y V                      6–11 años (1° a 6° grado)
Secundaria                 VI y VII                         12–16 años (1° a 5° grado)

La Ley N° 28044 establece que la educación es obligatoria en los tres niveles [6][7]. La EBR se organiza
según el Currículo Nacional de la Educación Básica (CNEB), aprobado por RM 281-2016-MINEDU [3][31].

3.2 Instancias del sistema educativo

El sistema se organiza en cuatro instancias de gestión descentralizada [5][7]:

   MINEDU (órgano rector nacional)
       DRE - Dirección Regional de Educación (nivel regional)
           UGEL - Unidad de Gestión Educativa Local (nivel local)
               IE - Institución Educativa (instancia de gestión)

El MINEDU formula política nacional, aprueba normas y supervisa [7]. Las DRE y UGEL autorizan,
registran, supervisan y sancionan a las IE privadas [5]. Las UGEL son el nexo operativo más frecuente
para las IE.

## Niveles educativos

4.1 Comparación estructural

Aspecto      Inicial (I)                     Inicial (II)    Primaria                   Secundaria

Ciclos       I (0-2 años)                    II (3-5 años)   III, IV, V                 VI, VII

Promoción    Automática                      Automática      Desde 2°: por              Por competencias
                                                             competencias

Áreas        Com, PS, Psicomotriz,           Com, PS, Psicomotriz, 11 áreas             11 áreas + EPT
principales  Descubrimiento mundo            CT, Mat

Horas mínimas 5h diarias / 25h semanales /   Igual           6h/30h/1100h               24h pedagógicas, 35h
                                                                                        laborales, 1200h anuales [9]
docente      900h anuales

Atención     Escolarizada y no escolarizada  Principalmente  Escolarizada               Escolarizada
             (PRONOEI)                       escolarizada

Evaluación   Promoción automática            Promoción       PRO/PER/RR según PRO/PER/RR según criterios
final                                        automática
                                                             criterios                  más exigentes al fin de ciclo

[Fuentes: 9, 19, 21, 33]

4.2 Áreas curriculares por nivel

Deep Research by TinyFish                                                                                              8/46
Inicial Ciclo I: Comunicación, Personal Social, Psicomotriz, Descubrimiento del Mundo [30]

Inicial Ciclo II: Comunicación, Castellano como segunda lengua*, Personal Social, Psicomotriz, Ciencia
y Tecnología, Matemática [30]

Primaria (ciclos III-V): Comunicación, Castellano como segunda lengua*, Inglés, Arte y Cultura,
Personal Social, Educación Religiosa, Educación Física, Ciencia y Tecnología, Matemática + Tutoría y
Orientación Educativa [30]

Secundaria (ciclos VI-VII): Comunicación, Castellano como segunda lengua*, Inglés, Arte y Cultura,
Desarrollo Personal Ciudadanía y Cívica, Ciencias Sociales, Educación Religiosa, Educación Física, Ciencia
y Tecnología, Educación para el Trabajo, Matemática + Tutoría [30]

*Solo en IE bilingües con lengua materna originaria o lengua de señas [30]

Horas semanales:

   • Inicial: 30 horas para áreas obligatorias [30]
   • Primaria: 26 horas obligatorias + 2 tutoría + 2 libre disponibilidad [30]
   • Secundaria (regular): 31 horas obligatorias + 2 tutoría + 2 libre disponibilidad [30]
   • Secundaria (JEC): 40 horas obligatorias + 2 tutoría + 3 libre disponibilidad [30]

## Instituciones públicas y privadas

5. DIFERENCIAS ENTRE INSTITUCIONES PÚBLICAS Y
PRIVADAS

Aspecto                     IE Pública                                 IE Privada

Marco normativo propio      DS 006-2021-MINEDU (Lineamientos           Ley 26549 + Proyecto Reglamento RM
                            gestión)                                   307-2026 (en transición) [5][40][41]

Matrícula                   Gratuita, sin condicionamientos [18]       Puede cobrar matrícula, pensión y cuota de
                                                                       ingreso según RI comunicado 30 días antes
                                                                       [18][41]

Evaluación                  RVM 094-2020 obligatoria                   RVM 094-2020 obligatoria (igual) [25][26]

CNEB                        Obligatorio                                Obligatorio; puede enriquecer sin omitir
                                                                       competencias [28]

SIAGIE                      Uso obligatorio                            Uso obligatorio [38]

Calendarización             Según RM 501-2025, puede ajustar la UGEL Puede fijar fechas distintas si cumple la
                                                                                             regulación vigente [12]

Compromisos de Gestión Escolar (CGE) 5 CGE obligatorios (DS 006-2021)  No aplican formalmente los CGE, pero los
                                                                       principios son referentes [40]

Supervisión                 UGEL/DRE/MINEDU                            UGEL/DRE/MINEDU con régimen
                                                                       sancionador explícito [5][41]

Personal                    Docentes en carrera pública (Ley 29944)    Régimen laboral privado [5]

Control asistencia docente  Director informa fin de mes a UGEL         Director lleva control; en régimen privado
                            (Formato 01/02) [9]                        el reporte a UGEL aplica según norma
                                                                       vigente [9]

Deep Research by TinyFish                                                                                             9/46
Reglamento Interno         Obligatorio       Obligatorio; debe comunicar condiciones
                                             30 días antes del proceso de vacantes
Retención de documentos por deuda No aplica  [18][41]

                                             Solo puede retener certificado si lo informó
                                             previamente; no puede retener FUM ni
                                             constancia de matrícula [13]

    Nota importante: Con el DS 005-2021-MINEDU derogado y el nuevo reglamento aún en proyecto [41], las
    IE privadas se encuentran en un período de transición. Las obligaciones que establecía el DS 005-2021 ya
    no tienen base reglamentaria específica, aunque la Ley 26549 y las normas técnicas sectoriales (CNEB,
    evaluación, matrícula) siguen plenamente vigentes.

## Procesos escolares

6.A ORGANIZACIÓN INSTITUCIONAL

6.A.1 Estructura organizativa

Una IE de EBR se organiza típicamente en:

Órgano de Dirección:

   • Director: responsable de la gestión institucional, pedagógica y administrativa. Lleva el control de
   asistencia del personal [9], elabora la calendarización [9], registra en SIAGIE [13][18], convoca al
   equipo de trabajo para evaluación [26].
   • Subdirector (en IE con más de un nivel o de mayor tamaño): apoya la dirección pedagógica.
Órgano Pedagógico:

   • Docentes de aula/área: responsables de la planificación curricular, ejecución pedagógica, evaluación
   y registro de asistencia de estudiantes.
   • Tutores: cada sección tiene un tutor designado, responsable del Plan Tutorial de Aula (PTA), la
   tutoría grupal e individual, la detección de señales de alerta y la comunicación con familias [37].
   • Coordinador de Tutoría: coordina el comité de TOE [37].
Personal de apoyo:

   • Auxiliares de educación: apoyan el control de asistencia y la disciplina escolar (principalmente en
   secundaria).
   • Personal administrativo: secretaría, tesorería, administración.
   • Psicólogo/trabajador social (en IE que los tienen): apoyo en bienestar y convivencia.
Órganos de participación:

   • CONEI (Consejo Educativo Institucional): en IE públicas, cautelan el control de asistencia de
   docentes [9].
   • APAFA/APAFA: asociación de padres.

6.A.2 Instrumentos de gestión institucional

Los instrumentos de gestión son: PEI, PAT, RI y PCIE (también llamado PCI) [8].

Deep Research by TinyFish                    10/46
Instr  Nombre completo          Período        Responsable               Responsable               Contenido principal
ume                                            elaboración               aprobación
nto                                                                                                Identidad, diagnóstico,
                                                                         Director (con             propuesta de gestión y
PEI Proyecto Educativo          Plurianual     Comunidad educativa       participación             pedagógica [8]
           Institucional        (3-5 años)     liderada por Director     comunidad)
                                                                                                   Metas, actividades,
PAT Plan Anual de Trabajo       Anual          Director y equipo         Director                  calendarización del año,
                                               docente                                             programación TOE
                                                                                                   [8][12][23]
RI     Reglamento Interno       Anual (actu Director y comunidad         Director
                                alizable)                                                          Organización, normas de
                                                                                                   convivencia, derechos/re
PCIE/ Proyecto Curricular       Plurianual     Docentes coordinados      Director                  sponsabilidades,
PCI Institucional                              por Director                                        mecanismos de atención
                                                                                                   [8]
PTOE   Plan de Tutoría,         Anual          Comité de TOE             Director
CE     Orientación Educativa y                 Tutor de aula             Director                  Diversificación curricular,
       Convivencia Escolar      Anual por                                                          programas por
                                sección                                                            nivel/área, enfoques [8]
PTA Plan Tutorial de Aula
                                                                                                   Acciones de tutoría,
                                                                                                   convivencia, prevención
                                                                                                   [37]

                                                                                                   Diagnóstico, objetivos,
                                                                                                   sesiones grupales,
                                                                                                   tutoría individual,
                                                                                                   espacios con familias
                                                                                                   [37]

Obligación de remisión a UGEL: La IE debe remitir a la UGEL, por medios digitales, la calendarización
del año escolar y la programación de actividades del PAT antes de la segunda semana lectiva [23].

6.B AÑO ESCOLAR Y CALENDARIZACIÓN 2026

6.B.1 Estructura del año escolar 2026

Aprobada por RM 501-2025-MINEDU (07/11/2025) [1][12][17]:

Bloque            Tipo                               Período                            Duración
Bloque I Gestión  Semanas de gestión (inicio)        02 – 13 marzo 2026                 2 semanas

Bloque I Lectivo  Semanas lectivas                   16 marzo – 15 mayo 2026            9 semanas
                                                     18 – 22 mayo 2026                  1 semana
Bloque II Gestión Semanas de gestión (intermedia)

Bloque II Lectivo Semanas lectivas                   25 mayo – 24 julio 2026            9 semanas
Bloque III Gestión Vacaciones / gestión (mitad año)  27 julio – 7 agosto 2026           2 semanas

Bloque III Lectivo Semanas lectivas                  10 agosto – 9 octubre 2026         9 semanas
Bloque IV Gestión Semanas de gestión (intermedia)    12 – 16 octubre 2026               1 semana

Bloque IV Lectivo Semanas lectivas                   19 octubre – 18 diciembre 2026 9 semanas

Deep Research by TinyFish                                                                          11/46
Bloque V Gestión Cierre administrativo  21 – 31 diciembre 2026       1.5 semanas
TOTAL                                   2 marzo – 31 diciembre 2026  36 sem. lectivas + 8 sem. gestión

Mínimos obligatorios: 160 días lectivos y 30 días de gestión [12][23].

Flexibilidad: Las DRE y UGEL pueden definir distribuciones distintas por razones bioclimáticas o
sociales; las IE privadas pueden establecer fechas distintas si cumplen la regulación vigente [12].

6.B.2 Actividades por tipo de semana

Semanas de gestión de inicio (Bloque I):

   • Elaboración/revisión del PAT, calendarización, instrumentos de gestión.
   • Planificación anual docente.
   • Preparación de ambientes, materiales.
   • Evaluación diagnóstica (se aplica en las primeras semanas lectivas) [12].
Semanas lectivas:

   • Desarrollo de actividades pedagógicas con estudiantes.
   • Registro de asistencia.
   • Evaluación formativa continua.
   • Al término de cada periodo: registro de niveles de logro en SIAGIE [12].
Semanas de gestión intermedias:

   • Trabajo colegiado, formación docente.
   • Revisión de instrumentos de gestión.
   • Actividades planificadas en el PAT.
Semanas de gestión de cierre (Bloque V):

   • Emisión de actas de evaluación.
   • Certificados y constancias.
   • Balance del año, rendición de cuentas.
   • Preparación preliminar del siguiente año [23].

6.B.3 Semanas de gestión — RM 239-2025-MINEDU

La RM 239-2025-MINEDU (deroga RM 153-2023) define los tres tipos de semanas de gestión, las
actividades de cada una y fija el mínimo de 30 días/8 semanas [23]. Los productos de estas semanas
deben conservarse en repositorio digital o físico, que la UGEL puede solicitar [23].

Docentes en bloque intermedio (vacaciones mitad año): los docentes del área pedagógica no
requieren asistir a la IE, salvo convocatoria expresa de la institución o instancia superior [23].

6.C MATRÍCULA Y TRAYECTORIA DEL ESTUDIANTE

6.C.1 Marco normativo

Deep Research by TinyFish                                            12/46
RM N° 010-2026-MINEDU (07/01/2026), que deroga la RM 447-2020 [6][7][27].

6.C.2 Tipos de matrícula

Tipo                       Período                                    Descripción

Matrícula regular          Quincena de diciembre – quincena de marzo  Previo al inicio de clases; para estudiantes que
                                                                      continúan o se incorporan [14]
Matrícula excepcional      Quincena de marzo – quincena de diciembre
Continuidad                Sin nuevo proceso                          Luego de iniciadas las clases [14]

Traslado                   Durante el año lectivo o antes del inicio  Estudiantes que permanecen en la misma IE;
                                                                      familia comunica al directivo con anticipación
Reincorporación            Cuando corresponda                         [18]

Primera matrícula al SEP   Proceso específico                         El estudiante desea cambiar de IE o modalidad
                                                                      [27]

                                                                      Estudiante que interrumpió por un año lectivo o
                                                                      más [27]

                                                                      Primera vez que ingresa al sistema educativo
                                                                      peruano [14]

6.C.3 Proceso de primera matrícula

Para menores de 6 años al 31 de marzo:

   1. El representante legal presenta DNI propio y del estudiante (o partida de nacimiento) [14][18].
   2. Se llena la Ficha Única de Matrícula (FUM) [6][14].
   3. El director registra en SIAGIE y genera código de estudiante [14][18].
   4. La IE entrega gratuitamente copia de la FUM [18].
Para mayores de 7 años al 31 de marzo: Debe realizarse prueba de ubicación o proceso de
convalidación, revalidación o reconocimiento de estudios independientes [14].

Edad normativa: se calcula con la edad cronológica al 31 de marzo del año de solicitud; no es
determinante, admite excepciones y no es criterio de prioridad para vacantes [14].

6.C.4 Ficha Única de Matrícula (FUM)

La FUM es el documento base del estudiante en el sistema [6][7][13][27]:

   • Se crea al ingresar por primera vez al SEP.
   • Acompaña al estudiante durante toda su trayectoria.
   • Se puede reemitir ante traslado o reincorporación.
   • Puede corregirse en cualquier momento a pedido del estudiante o representante legal mediante
   solicitud al director, quien modifica en SIAGIE [13].
   • La IE no puede retenerla por deuda [13].
Datos de la FUM: datos personales del estudiante (nombre, DNI/CE, fecha de nacimiento, sexo), datos
de la IE, grado/sección, representante legal y firma del director [13].

6.C.5 Traslado y reincorporación

Deep Research by TinyFish                                                  13/46
Traslado:
   • El colegio de destino registra la matrícula en SIAGIE en máximo 72 horas [13].
   • El colegio de destino no puede negarse por falta de información de logros [13].
   • Se reemite FUM [6].

Retiro: posible tras 60 días consecutivos sin asistir o sin contacto [13].
Reincorporación: aplica cuando el estudiante interrumpió por un año lectivo o más; debe indicar su
código de estudiante [14][27].

6.C.6 Prohibiciones en la matrícula
Colegios públicos — prohibiciones: condicionarla a evaluación de admisión, compra de útiles, pago de
donaciones, aportaciones o cuotas, presentación de documentos adicionales [18].
Colegios privados: deben comunicar condiciones, montos y oportunidades de pago en su RI con 30
días de anticipación antes del proceso de vacantes [18]. El proyecto de nuevo reglamento (RM 307-2026)
prohíbe prácticas discriminatorias en el acceso [41].

6.C.7 Vacantes para estudiantes con discapacidad
Las IE públicas y privadas de EBR y EBA deben asignar mínimo dos vacantes por aula en cada año
lectivo para estudiantes con discapacidad (Ley 32289) [6][7][27]. El MINEDU debe mantener un registro
público virtual en tiempo real de vacantes disponibles [7][27].

6.C.8 Exoneración de áreas
Solo durante el proceso de matrícula se puede solicitar al director la exoneración de Educación Religiosa
y/o Educación Física; se ofrecen otras actividades no evaluadas a los exonerados [14].

6.C.9 Medios de articulación de la trayectoria
La norma define: certificación, convalidación, revalidación, subsanación y prueba de ubicación [6].

6.D GESTIÓN CURRICULAR Y PEDAGÓGICA

6.D.1 El CNEB: estructura jerárquica
El CNEB fue aprobado por RM 281-2016-MINEDU y modificado por RM 159-2017 [19][28]. Es el marco
curricular oficial desde el año escolar 2017, obligatorio para IE públicas y privadas [28][31].
Jerarquía conceptual del CNEB:

   PERFIL DE EGRESO
      (visión integral de aprendizajes al terminar la EB)

    ENFOQUES TRANSVERSALES (7)
      (valores y actitudes que atraviesan todas las áreas)

    COMPETENCIAS (31 total: 29 en áreas + 2 transversales)
         (facultad de combinar capacidades para un propósito)

       CAPACIDADES (2 a 6 por competencia)

Deep Research by TinyFish  14/46
         (recursos: conocimientos, habilidades, actitudes)

       ESTÁNDARES DE APRENDIZAJE
            (descripción del desarrollo de la competencia por ciclos)

          DESEMPEÑOS (por grado o edad)
             (descripción observable de la actuación del estudiante)

[Fuentes: 3, 10, 20, 28, 31]

Competencias transversales (2):

   1. Se desenvuelve en entornos virtuales generados por las TIC
   2. Gestiona su aprendizaje de manera autónoma
[10][28]

Total de competencias: 31 (29 en áreas + 2 transversales) [10][28][29]

Enfoques transversales (7): derechos, inclusivo o de atención a la diversidad, intercultural, igualdad
de género, ambiental, orientación al bien común, búsqueda de la excelencia [19][28].

6.D.2 Diferencia entre elementos curriculares e instrumentos de planificación docente

Elemento        Naturaleza                       Quién lo define             Para qué se usa
Competencia     Marco curricular oficial (CNEB)  MINEDU
                                                                             Referente de aprendizaje a lograr;
Capacidad       Marco curricular oficial (CNEB)  MINEDU                      unidad de calificación

Estándar de     Marco curricular oficial (CNEB)  MINEDU (IPEBA)              Recursos que combina el
aprendizaje                                                                  estudiante para ser competente
Desempeño       Marco curricular oficial (CNEB,  MINEDU
                programas)                                                   Nivel esperado por ciclo; referente
Criterio de     Instrumento pedagógico           Docente, orientado por      del nivel de logro
evaluación                                       MINEDU
Evidencia       Producción o actuación del       Estudiante (propiciada por  Referente observable por grado;
                estudiante                       docente)                    guía la evaluación en aula
Instrumento de  Herramienta docente              Docente
evaluación                                                                   Referente específico para juzgar el
Conclusión      Resultado del juicio docente     Docente                     nivel de desarrollo
descriptiva
                                                                             Sustento para emitir el juicio
                                                                             evaluativo

                                                                             Recoger información sobre la
                                                                             evidencia

                                                                             Comunicar el nivel de logro;
                                                                             registro en SIAGIE

[Fuentes: 20, 25, 26]

6.D.3 Áreas curriculares por nivel y competencias
Matemática (Primaria y Secundaria) — 4 competencias:

   • Resuelve problemas de cantidad
   • Resuelve problemas de regularidad, equivalencia y cambio
   • Resuelve problemas de forma, movimiento y localización

Deep Research by TinyFish                                                              15/46
   • Resuelve problemas de gestión de datos e incertidumbre
[10]

En Inicial: las áreas cambian según el ciclo; en Ciclo I se trabajan Personal Social, Psicomotriz,
Comunicación y Descubrimiento del Mundo [10].

Principio general: las competencias de cada área se mantienen dentro de un nivel; lo que cambia por
grado son los desempeños [10].

En Secundaria: Personal Social se divide en Desarrollo Personal, Ciudadanía y Cívica (2 competencias) y
Ciencias Sociales (3 competencias) [10].

6.D.4 Instrumentos de planificación del docente

Instrumento                    Horizonte           Responsable Contenido
Programación Curricular Anual  Año escolar
Unidad Didáctica               Semanas / bimestre  Docente  Competencias, unidades, distribución temporal

Sesión de Aprendizaje          Una clase           Docente  Situación significativa, competencias, capacidades,
                                                            secuencia de sesiones, evaluación [32]
Registro Auxiliar del Docente  Continuo
                                                   Docente  Propósito, secuencia didáctica, estrategias,
                                                            evaluación

                                                   Docente  Registro de evidencias, valoraciones, asistencia de
                                                            aula

Estructura de la Unidad Didáctica: título, situación significativa, aprendizajes esperados, producto(s)
principal(es), secuencia de sesiones, evaluación (con instrumentos), materiales [32].

La duración de la unidad es variable según la complejidad de competencias y los ritmos de
aprendizaje [32].

6.D.5 Diversificación curricular

El CNEB es la base; las IE pueden diversificarlo a nivel regional (DRE) e institucional (PCIE). Las IE
privadas pueden enriquecer la propuesta curricular pero no pueden omitir competencias y desempeños
del CNEB [28][31].

6.E EVALUACIÓN DE APRENDIZAJES

6.E.1 Marco normativo
RVM N° 094-2020-MINEDU, modificada por RVM N° 048-2024-MINEDU [2][17][25][26]. Obligatoria para
toda la EBR, pública y privada [25][26].

6.E.2 Enfoque evaluativo
La evaluación es formativa, permanente, continua y flexible [25][26]. No consiste en distinguir entre
los que aprueban y no aprueban [21]. Asume formas de autoevaluación, heteroevaluación y
coevaluación [26].

6.E.3 Cadena evaluativa: de competencia a conclusión descriptiva

Deep Research by TinyFish                                                                                 16/46
COMPETENCIA (qué debe lograr)

CRITERIOS DE EVALUACIÓN (referente específico para juzgar)

SITUACIÓN DE EVALUACIÓN (propuesta por el docente)

EVIDENCIAS (producciones o actuaciones del estudiante)

INSTRUMENTO DE EVALUACIÓN (recoge información de la evidencia)

VALORACIÓN (contrasta evidencia con criterios)

CONCLUSIÓN DESCRIPTIVA (juicio docente sobre el nivel de logro)

   NIVEL DE LOGRO (AD / A / B / C)

[Fuentes: 20, 21, 25, 26]

Definiciones precisas:

   • Criterio de evaluación: referente específico para el juicio de valor sobre el nivel de desarrollo de la
   competencia; describe características que debe demostrar el estudiante [20].
   • Evidencias: producciones y/o actuaciones del estudiante en situaciones definidas que permiten
   interpretar lo aprendido [20][26]. Las producciones son permanentes; las actuaciones se observan en
   el momento o se registran [20].
   • Instrumento de evaluación: estrategia para recoger información sobre evidencias (rúbricas, listas
   de cotejo, registros anecdóticos, portafolios) [20][28].
   • Conclusión descriptiva: juicio docente basado en evidencias sobre el desempeño complejo del
   estudiante respecto a una competencia en un periodo; señala avances, dificultades y
   recomendaciones [20][25][26]. Se redacta por competencia, no por área completa [11]. En SIAGIE:
   hasta 350 caracteres [11][21].
   • Nivel de logro: expresión literal derivada de la conclusión descriptiva [21][28].

6.E.4 Escala de calificación

Código  Denominación                            Descripción
AD      Logro destacado                         Supera el nivel esperado [21][28]
A       Logro esperado                          Alcanza el nivel esperado [21][28]
B       En proceso                              Próximo a alcanzar el nivel esperado [21][28]
C       En inicio                               Lejos del nivel esperado [21][28]

Vigente para todos los niveles y modalidades de la EB desde 2023 [21]. Es la única escala autorizada
; las calificaciones numéricas están prohibidas en EBR [11][28].

Importante: el nivel de logro se determina por competencia, no por área, y no se promedia entre
periodos; el nivel del último periodo trabajado es el que se consigna [21].

6.E.5 Informe de Progreso

Documento pedagógico que comunica al término de cada periodo los niveles de logro por
competencia [20][21]. Incluye conclusiones descriptivas. Se entrega en entrevista con la familia [20]. Se

Deep Research by TinyFish                                                                      17/46
emite al término de cada bloque de semanas lectivas [20][21].

6.E.6 Escala de registros en SIAGIE

SIAGIE distingue dos campos por estudiante-competencia: la conclusión descriptiva (hasta 350
caracteres) y las observaciones generales del estudiante [11]. Al término de cada periodo, el docente
registra el nivel de logro y la conclusión en SIAGIE [12].

6.E.7 Promoción, permanencia y recuperación

Regla general: el nivel de logro del último periodo del año es el que determina la situación final [21].

Educación Inicial (ciclos I y II): Promoción automática [21][33].

Educación Primaria:

Grado  Tipo                Condición de promoción (PRO)       Condición de               Condición de
                                                              permanencia (PER)          recuperación (RR)

1°     Intermedio fin      Automática                         —                          —

       ciclo

2°     Fin de ciclo III    A o AD en mitad comp. en 4 áreas;  Análisis colegiado         C en mitad comp. en 4+
                                                                                         áreas
                           B en las demás

3°     Intermedio          B en mitad comp. en todas las áreas Análisis colegiado        C en > mitad comp. en 4+
                                                                                         áreas

4°     Fin de ciclo IV     A o AD en mitad comp. en 4 áreas;  Análisis colegiado         C en mitad comp. en 4+
                                                                                         áreas
                           B en las demás

5°     Intermedio          B en mitad comp. en todas las áreas Análisis colegiado        C en > mitad comp. en 4+
                                                                                         áreas

6°     Fin de ciclo V      A o AD en mitad comp. en 4 áreas;  Análisis colegiado         C en mitad comp. en 4+
                                                                                         áreas
                           B en las demás

[Fuentes: 21, 33]

Educación Secundaria (modificada por RVM 048-2024):

Grado              Tipo                    Condición de promoción

1°                 Intermedio              B en mitad comp. en todas las áreas [3[43]4]

2°                 Fin de ciclo VI         A o AD en mitad comp. en 3 áreas; B en las demás [3[3]3]

3°                 Intermedio              B en mitad comp. en todas las áreas [3[43]4]

4°                 Intermedio              B en mitad comp. en todas las áreas [3[43]4]

5°                 Fin de ciclo VII        A o AD en mitad comp. en 3 áreas; B en las demás [3[3]3]

Regla de "mitad" con número impar de competencias: si el área tiene 5 competencias, la mitad son
3; si tiene 3 competencias, la mitad son 2 [21][33].

Competencias transversales: no se tienen en cuenta para la promoción, permanencia o
recuperación [21].

Deep Research by TinyFish                                                                                   18/46
Situaciones finales en SIAGIE: PRO (promovido), PER (permanece), RR (requiere recuperación) [21][33].
El "Cierre Anual" es automatizado en SIAGIE [21].

Recuperación pedagógica: se organiza en enero-febrero; puede ser presencial o mediante carpetas
pedagógicas [33][34][35]. Los criterios para superar la recuperación dependen del grado y ciclo [33].

Permanencia: puede pedirla el padre/madre/apoderado o sugerirla el colegio; el director decide y avisa
a la UGEL [34]. Debe evaluarse en sesiones colegiadas [21].

6.F ASISTENCIA Y CONVIVENCIA

6.F.1 Control de asistencia de estudiantes

   • El docente registra diariamente la asistencia de los estudiantes de su aula/sección.
   • El registro se lleva en el Registro Auxiliar del Docente y se consolida en el sistema.
   • SIAGIE registra la asistencia mensual de los estudiantes [22].
   • El seguimiento de inasistencias prolongadas (60 días consecutivos sin asistir o sin contacto) puede
   derivar en retiro [13].

6.F.2 Control de asistencia del personal docente

   • El control de asistencia y permanencia del personal docente es responsabilidad del Director [9].
   • Los docentes registran diariamente en el Formato 01 (horas de trabajo pedagógico), consolidado
   mensualmente en el Formato 02, remitido a la UGEL [9].
   • Las UGEL remiten semestralmente a la DRE el Formato 03 y las DRE trimestralmente el Formato 04
   a la OCSR del MINEDU [9].
   • El Director informa cada fin de mes a la UGEL las inasistencias y tardanzas para los descuentos y
   sanciones [9].
   • El incumplimiento de remisión en los plazos es falta disciplinaria [9].
   • Los descuentos por incumplimiento de jornada no tienen naturaleza disciplinaria y no eximen de
   sanción [9].
   • El personal puede solicitar permiso sin compensación hasta 3 días al año por motivos personales,
   con justificación y autorización previa del Director [9].

6.F.3 Normas de convivencia y medidas correctivas

Marco normativo:

   • DS N° 004-2018-MINEDU: Lineamientos para la Gestión de la Convivencia Escolar [24].
   • DS N° 021-2026-MINEDU: Regula la disciplina escolar [36].
   • RM N° 383-2025-MINEDU: Actualiza protocolos de atención de violencia (deroga RM
   274-2020) [36][37].
   • Ley N° 29719 y su Reglamento DS 010-2012-ED: Convivencia sin violencia [24].
   • Ley N° 30403: Prohíbe castigo físico y humillante [24].
   • RVM N° 212-2020-MINEDU: Lineamientos de Tutoría y Orientación Educativa [37].
Medidas correctivas: buscan orientar la formación y cambio de comportamientos; estrategias incluyen

Deep Research by TinyFish  19/46
diálogo, mediación, negociación, consejería y reparación [24]. Las fallas leves las decide el docente; las
graves y muy graves, el director [36].
Distinción entre disciplina y violencia:

   • Una falta puede ser simultáneamente disciplinaria y un caso de violencia escolar [36].
   • El registro en el Libro de Incidencias no exime la obligación de activar los protocolos de
   violencia [36].
   • El responsable de convivencia sube documentos al portal SíseVe [36].
6.F.4 SíseVe y protocolos de violencia
SíseVe es la aplicación virtual del MINEDU para reportar casos de violencia escolar [24][36]:
   • Permite reportar a cualquier persona.
   • Las instancias de gestión brindan seguimiento colaborativo e interconectado [24].
   • Todo caso de violencia exige aplicar los protocolos y registrarlo en el Portal SíseVe y en el Libro de
   Registro de Incidencias [36].
   • Si el presunto agresor es el director, la UGEL asume la atención [36].
   • Los protocolos actualizados están en la RM 383-2025-MINEDU [36][37].
6.F.5 Libro de Registro de Incidencias
Obligatorio para registrar incidentes de convivencia [36]. Se mantiene en la IE. Los documentos de
menores están protegidos por la Ley 29733 [36].

6.F.6 Rol del tutor en convivencia
El tutor debe detectar señales de alerta de vulneración de derechos e informar al director y al
comité [37]. El docente no tutor tiene el mismo deber de detección [37].

6.G GESTIÓN ADMINISTRATIVA Y DOCUMENTAL

(Ver Sección 7 — Matriz de Documentos)

6.H SISTEMAS OFICIALES DE INFORMACIÓN

6.H.1 SIAGIE — Sistema de Información de Apoyo a la Gestión de la IE

Naturaleza: Plataforma web del MINEDU administrada por la Unidad de Estadística del MINEDU [4][13].
No tiene API pública [39].

Finalidad: Constituye el registro administrativo oficial de la trayectoria educativa del estudiante,
basado en datos de matrícula y evaluación [6][13][27].

Procesos que se realizan en SIAGIE:

Proceso                              Descripción

Matrícula                            Registro de datos personales, nivel, grado, sección; generación de código
                                     de estudiante [4][14][18]

Deep Research by TinyFish                                                                             20/46
FUM                           Generación y emisión de la Ficha Única de Matrícula [6][13]
Nóminas de matrícula
Registro de asistencia        Documento de inicio del año escolar [38]
Registro de notas/evaluación
                              Asistencia mensual de estudiantes [22]
Actas de evaluación
                              Niveles de logro por competencia y conclusiones descriptivas (hasta 350
Cierre de año escolar         caracteres) por periodo [4][11][21]

Traslados                     Generadas al cierre del año; incluyen calificación final por
Certificados y constancias    área/competencia, situación final y observaciones [22][35][38]

Promoción automática          Proceso secuencial: cierre de periodos Acta Final Fase Regular Fase de
                              Recuperación Año Escolar [3[53]5]

                              Registro de traslado en máximo 72 horas por IE de destino [13]

                              Generación de certificados de estudios y constancias de matrícula
                              [4][13][22]

                              Sistema calcula situación final según RVM 094-2020 y RVM 048-2024 [4][35]

Usuarios del SIAGIE:

   • Director: usuario exclusivo, registra matrícula y evaluación, asigna accesos a docentes y
   personal [13].
   • Docentes y personal administrativo: accesos asignados por el director [13][22].
   • UGEL: intervención excepcional [13].
   • Familias: no tienen usuario propio en SIAGIE [13].
Proceso de cierre de año en SIAGIE (secuencia documentada):

   1. Verificar que todos los periodos evaluativos estén en estado "Cerrado" sin alertas [35].
   2. Revisar reporte preliminar de promoción/recuperación/permanencia conforme a RVM 048-2024 [35]
   .
   3. Generar y aprobar Acta Oficial de Evaluación Final por sección [35].
   4. Una vez aprobada el acta, SIAGIE bloquea la edición directa de notas; errores requieren
   Rectificación de Acta con aprobación del Especialista SIAGIE de la UGEL [35].
   5. Cerrar Fase Regular [35].
   6. Gestionar Fase de Recuperación (enero-febrero del año siguiente) [35].
   7. Cerrar Fase de Recuperación [35].
   8. Ejecutar cierre del Año Escolar 2026 y activar Año Escolar 2027 [35].
Qué NO cubre SIAGIE:

   • Gestión interna de pensiones y pagos.
   • Comunicación continua con familias.
   • Planificación curricular y sesiones de aprendizaje.
   • Gestión detallada de incidencias de convivencia.
   • Portal de acceso para padres/apoderados.
   • Control de asistencia del personal docente (Formatos 01/02 son independientes).

Deep Research by TinyFish     21/46
   • Gestión de documentos institucionales (PEI, PAT, RI, PCIE).
Interoperabilidad del Sistema de Matrícula Digital: el SMD tiene interoperabilidad con SIAGIE,
RENIEC, Migraciones y otras bases de datos públicas para validar información [27]. Aplica en IE públicas
focalizadas [27][14].

Constancia de Logros de Aprendizaje: disponible en constancia.minedu.gob.pe para estudios desde
2013, gratuita [22]. Certificado de Estudios digital: tramitable en certificado.minedu.gob.pe para
estudios desde 2013 [22]. Plazos de entrega: 3 días hábiles si el sistema tiene datos; 30 días si no; 40
si Mi Certificado reporta incidencias [13].

## Documentos y registros

Documento       Finalidad         Obligatorie  Responsabl     Momento           Destinatario Fundamento          En SIAGIE
                                  dad          e                                                      normativo
                                               elaboración

Ficha Única de  Registro oficial  Obligatorio  Director/secr  Primera           Estudiante/fa  RM 010-2026 /     Sí —
Matrícula       del estudiante                 etaría         matrícula;        milia (copia   DS                genera
(FUM)           en el SEP                                     reemitir en tras  gratuita)      011-2012-ED       código
                                                              lado/reincorpo                   [6][7]
                                                              ración

Nómina de       Listado oficial   Obligatorio  Director       Inicio del año    UGEL           RM 010-2026       Sí — se gen
Matrícula       de estudiantes                                escolar                          [38]              era/exporta
                matriculados

Constancia de   Acredita          Obligatorio Director        A solicitud       Familia        RM 010-2026 /     Sí — se
Matrícula       matrícula         a pedido                                                     RM 452-2025       genera
                vigente                                                                        [13]

Informe de      Comunica          Obligatorio  Docente/tuto   Al término de     Familia (en    RVM 094-2020      Parcial
Progreso        niveles de                     r              cada periodo      entrevista)    [20][21]          (niveles y c
                logro por                                     lectivo                                            onclusiones
                competencia                                                                                      )
                por periodo

Registro        Registro          Práctica     Docente        Continuo          Director (en   Práctica          No
Auxiliar del    interno de        obligatoria                                   supervisión)
Docente         evidencias,                                                                    derivada de
                notas y
                asistencia                                                                     RVM 094-2020

Acta de         Registro oficial  Obligatorio  Director       Cierre del año    UGEL/MINED     RVM 094-2020      Sí — se
Evaluación      de situación                                  escolar           U              / RVM             genera y
Final           final del                                                                      048-2024          aprueba
                estudiante                                                                     [25][35]

Certificado de  Acredita          Obligatorio Director        A solicitud       Estudiante/fa  DS                Sí (desde
Estudios        estudios          a pedido                                      milia          011-2012-ED /     2013)
                concluidos                                                                     RM 452-2025
                                                                                               [22][13]

Constancia de   Acredita          A pedido /   MINEDU         A solicitud       Familia        RM 452-2025 Sí
Logros de       historial         MINEDU lo                                                    [22]
Aprendizaje     académico         genera

Calendarizació  Planificación     Obligatorio Director        Antes de inicio   UGEL           RM 501-2025 / No
n del año       del tiempo                                    del año / 2ª                     RM 239-2025
escolar                                                       semana lectiva                   [23]

Deep Research by TinyFish                                                                                                 22/46
PEI            Planificación     Obligatorio Director +         Plurianual        Comunidad/ Ley 28044 / DS No

               institucional                  comunidad                           UGEL          011-2012 [8]

               plurianual

PAT            Plan Anual de Obligatorio Director +             Inicio del año UGEL             RM 501-2025 / No

               Trabajo                        docentes          escolar           (remitir      RM 239-2025

                                                                (semana           digitalmente) [8][23]

                                                                gestión I)

RI             Reglamento        Obligatorio Director +         Anual             Comunidad/ Ley 28044 [8] No

               Interno                        comunidad (actualizable) UGEL

PCIE/PCI       Proyecto          Obligatorio Docentes +         Plurianual        Uso interno/ Ley 28044 [8] No
               Curricular IE                          Director                    UGEL

Plan Tutorial  Planificación de  Obligatorio  Tutor de aula Inicio del año        Director      RVM 212-2020 No
de Aula (PTA)  tutoría por                                                                      [37]
               sección

PTOECE         Plan de TOE y     Obligatorio Comité de          Inicio del año Director         RVM 212-2020 No
               Convivencia                            TOE                                       [37]
               Escolar

Libro de       Registro de       Obligatorio  Responsable       Continuo          Director/UGE  DS 004-2018 /     No (SíseVe)
Registro de    incidentes de                  de convivenc                        L             RM 383-2025
Incidencias    convivencia                    ia/Director                                       [24][36]

Reporte en     Registro de       Obligatorio  Responsable       Al detectarse el  UGEL/DRE/M    DS 004-2018 /     No (sistema
SíseVe         violencia         en casos de  de                caso              INEDU         RM 383-2025       externo)
               escolar           violencia    convivencia                                       [24][36]

Formato 01     Registro diario   Obligatorio  Director          Diario            UGEL          Norma de          No
(control       de horas
asistencia     pedagógicas                                                        (mensual,     control
docente)
                                                                                  Formato 02) asistencia

                                                                                                docente [9]

Formato 02     Consolidado       Obligatorio Director           Mensual           UGEL          Norma de          No
(consolidado   mensual de
mensual)       asistencia                                                                       control
               docente
                                                                                                asistencia

                                                                                                docente [9]

Documentació   Acredita el       Obligatorio Director IE or Al momento            IE destino / RM 010-2026 Sí
n de traslado  proceso de                             igen/destino del traslado
               traslado                                                           UGEL          [27]

## Responsables y funciones

Rol                           Funciones principales             Documentos que genera           Registros en SIAGIE
Director
                              Gestión institucional integral;   PAT, calendarización, nóminas,  Matrícula, nóminas, actas,
Subdirector                   control asistencia docente;       actas, FUM, constancias,        cierre de año
                              registro en SIAGIE;               certificados, Formato 02
                              calendarización; aprobación de
                              instrumentos; comunicación
                              con UGEL; decisión sobre
                              promoción/permanencia

                              Apoyo a la dirección              Informes pedagógicos            Según delegación
                              pedagógica; supervisión
                              docente

Deep Research by TinyFish                                                                                                   23/46
Docente                    Planificación curricular;         Programación anual, unidades,   Notas/niveles de logro,
                           enseñanza; evaluación             sesiones, registro auxiliar,    conclusiones descriptivas,
                           formativa; registro de            informe de progreso             asistencia de estudiantes
                           asistencia y evidencias;
                           informes de progreso

Tutor                      Tutoría grupal e individual;      PTA, registros de tutoría,      —

                           PTA; comunicación con             citaciones

                           familias; detección de señales

                           de alerta; colabora en informe

                           de progreso

Auxiliar de educación      Control de asistencia (apoyo);    Registro de asistencia (apoyo) —
                           disciplina escolar; registro de
                           tardanzas

Personal administrativo /  Gestión documental; atención      FUM, constancias, archivos      Apoyo al director
Secretaría                 al público; trámites de
                           matrícula, constancias,
                           certificados

Responsable de convivencia Gestión del Libro de              Libro de Incidencias, reportes —

                           Incidencias; reporte en SíseVe; SíseVe

                           implementación de protocolos

UGEL                       Autorización, registro,           Autorizaciones, resoluciones    Aprobación excepcional /
                           supervisión y sanción de IE;                                      rectificación de actas
                           recibe informes mensuales de
                           asistencia; interviene en SIAGIE
                           excepcionalmente; aprueba
                           rectificaciones de actas

DRE                        Supervisión regional; recibe      Informes regionales             —

                           Formato 03

MINEDU                     Órgano rector; aprueba            Normas técnicas, instructivos Administrador del sistema
                           normas; administra SIAGIE;
                           genera certificados digitales

Familia / Apoderado        Matrícula inicial; continuidad;   Declaraciones juradas,          No tiene acceso directo
                           recibe informes de progreso;      solicitudes
                           puede solicitar exoneración,
                           corrección de FUM, traslado

## Indicadores

9.1 Indicadores de los Compromisos de Gestión Escolar (CGE) — para IE
públicas

Los CGE están establecidos por DS 006-2021-MINEDU [40]. Son formalmente aplicables a IE públicas,
pero son referentes útiles para cualquier IE:

CGE      Denominación                                 Qué mide                                  Fuente

CGE 1    Desarrollo integral de los estudiantes       Logros de aprendizaje por competencia     SIAGIE / Actas

CGE 2    Acceso hasta culminación de trayectoria Matrícula, retención, conclusión de            SIAGIE
                                                                       estudios

Deep Research by TinyFish                                                                                                24/46
CGE 3          Gestión de condiciones operativas     Cumplimiento de condiciones de          PAT, registros
CGE 4          Gestión de práctica pedagógica        funcionamiento                          Supervisión
CGE 5          Gestión del bienestar escolar                                                 SíseVe, Libro de Incidencias
                                                     Implementación del CNEB, planificación
                                                     docente

                                                     Convivencia, prevención de violencia

[Fuente: 40]

9.2 Indicadores normativos verificados

Indicador           Qué mide              Datos necesarios    Fuente         Responsa Frecuen Fundamento

                                                                             ble             cia

Días lectivos       Cumplimiento del      Registro de días con Calendarizació Director       Mensual    RM 501-2025 [12]
cumplidos           mínimo de 160 días                                                       / al
                    lectivos              clases              n / registros                  cierre

Días de gestión     Cumplimiento del      Registro de semanas PAT            Director        Al cierre  RM 501-2025 /
cumplidos                                                                                               RM 239-2025
                    mínimo de 30 días de de gestión                                                     [12][23]

                    gestión

Horas efectivas de  Cumplimiento del      Formato 01          Formato 01     Director        Diario/m Norma asistencia
trabajo pedagógico  mínimo horario por                                                       ensual docente [9]
                    nivel

Tasa de matrícula   Estudiantes           N° matriculados     SIAGIE         Director        Inicio     RM 010-2026 [6]
oportuna            matriculados antes    regulares / total                                  del año
                    del inicio de clases  estimado

Vacantes para       Cumplimiento de       Nómina de vacantes  SIAGIE /       Director        Anual      Ley 32289 [6][7]
discapacidad        mínimo 2 vacantes                         registro de
                    por aula                                  vacantes

Inasistencias       Días de inasistencia  Formato 01          Director       Mensual         Director Norma asistencia
docentes            del personal                                             (Formato                        docente [9]
                                                                             02)

Situación final de  Distribución          Actas de evaluación SIAGIE / Actas Director        Cierre     RVM 094-2020
estudiantes         PRO/PER/RR                                                               de año     [21]

Casos registrados   Incidencias de        Reportes SíseVe     Portal SíseVe  Responsab       Continu    DS 004-2018 / RM
en SíseVe           violencia escolar                                        le conviven     o          383-2025 [24][36]
                    atendidas                                                cia

9.3 Indicadores pedagógicos y de gestión interna (no reglamentados
con fórmula oficial)

Nota: Las fórmulas siguientes son derivadas de la lógica de los documentos oficiales y de prácticas
documentadas, pero no son fórmulas publicadas oficialmente en normas. Se presentan como indicadores
de gestión interna.

Indicador                                         Qué mide                                        Referencia normativa

% estudiantes con logro A o AD por competencia Calidad del aprendizaje por competencia            RVM 094-2020 [25]

Deep Research by TinyFish                                                                                            25/46
% estudiantes que requieren recuperación        Porcentaje en situación RR al cierre  RVM 094-2020 [21]
% estudiantes que superan la recuperación
Tasa de retención                               Eficacia del proceso de recuperación  RVM 094-2020 [33]

% asistencia mensual de estudiantes             Estudiantes que concluyen el año vs. matriculados CGE 2 [40]
N° incidencias de convivencia por tipo          iniciales
% docentes con planificación curricular al día
                                                Regularidad de asistencia             SIAGIE [22]

                                                Clima escolar                         DS 004-2018 [24]

                                                Gestión pedagógica                    RM 501-2025 [12]

## SIAGIE y otros sistemas

10.1 SIAGIE — Resumen de módulos

Módulo                      Funciones principales                                     Usuarios
Configuración de IE         Datos de la institución, año escolar, fases, periodos     Director
Matrícula                   FUM, registro de estudiantes, generación de código,       Director / Secretaría
                            nóminas
Asistencia                  Registro mensual de asistencia de estudiantes             Docentes / Secretaría
Evaluación                  Registro de niveles de logro y conclusiones descriptivas  Docentes
                            por competencia y periodo
Actas                       Generación, aprobación y envío de actas de evaluación     Director
                            finales
Traslados                   Registro de traslados entre IE                            Director
Certificados y constancias  Generación de documentos oficiales                        Director / MINEDU
Cierre de año               Proceso secuencial de cierre de fases y del año           Director
Reportes                    Estadísticas de matrícula, asistencia, rendimiento        Director / UGEL

[Fuentes: 4, 13, 22, 35]

10.2 Limitaciones documentadas del SIAGIE

   1. Sin API pública: no es posible integración automatizada; los archivos deben subirse
   manualmente [39].
   2. Sin portal para familias: las familias no tienen acceso directo [13].
   3. Bloqueo ante inconsistencias: el sistema bloquea la generación de actas si hay inconsistencias en
   nóminas, traslados o calificaciones [35].
   4. Límite de caracteres en conclusión descriptiva: 350 caracteres por competencia por
   periodo [11][21].
   5. Bloqueo post-aprobación de actas: una vez aprobada el acta, la edición requiere Rectificación
   formal con intervención de la UGEL [35].

Deep Research by TinyFish                                                                                     26/46
   6. Cobertura parcial de asistencia docente: el SIAGIE no reemplaza los Formatos 01/02 de control
   de asistencia del personal [9].
   7. No gestiona planificación pedagógica interna (unidades, sesiones, etc.) [reseña funcional].

10.3 Otros sistemas oficiales

Sistema                    Finalidad                                        URL referencial
SíseVe                     Reporte y seguimiento de violencia escolar       siseve.pe
constancia.minedu.gob.pe   Constancia de Logros de Aprendizaje              constancia.minedu.gob.pe
certificado.minedu.gob.pe  Certificado de Estudios digital                  certificado.minedu.gob.pe
Identicole / SMD           Búsqueda de IE y matrícula digital (IE públicas  identicole.minedu.gob.pe [14]
                           focalizadas)
RENIEC / Migraciones       Validación de identidad (integrado con SMD)      — [27]

## Diagramas

Diagrama 1: Funcionamiento general de una IE

   graph TD
      A[MINEDU\nÓrgano rector] -->|Normas, CNEB, SIAGIE| B[DRE\nDirección Regional]
      B -->|Supervisión, lineamientos| C[UGEL\nGestión local]
      C -->|Autorización, registro, supervisión| D[IE - Institución Educativa]

      D --> E[Órgano de Dirección\nDirector / Subdirector]
      D --> F[Órgano Pedagógico\nDocentes / Tutores]
      D --> G[Personal Administrativo\nSecretaría / Tesorería]
      D --> H[Comunidad Educativa\nFamilias / Estudiantes]

      E -->|Gestión institucional| I[Instrumentos: PEI PAT RI PCIE]
      F -->|Gestión curricular| J[CNEB Planificación Evaluación]
      G -->|Gestión documental| K[SIAGIE / Documentos]

      I --> L[Resultados: Aprendizajes\nBienestar Convivencia]
      J --> L
      K --> L

      C -->|Recibe informes, nóminas, actas| D
      D -->|Reporta en SIAGIE| A

Este diagrama representa la relación entre las instancias del sistema educativo y la organización interna de
una IE, según Ley 28044, DS 011-2012-ED y normas sectoriales [3][5][7][8].

Diagrama 2: Ciclo completo del año escolar 2026

gantt
   title Año Escolar 2026 — RM 501-2025-MINEDU
   dateFormat YYYY-MM-DD
   axisFormat %b

   section Gestión

Deep Research by TinyFish                                                                                  27/46
      Bloque I Gestión (inicio) :g1, 2026-03-02, 2026-03-13                                   28/46
      Bloque II Gestión (intermedia):g2, 2026-05-18, 2026-05-22
      Bloque III Gestión (vacaciones): g3, 2026-07-27, 2026-08-07
      Bloque IV Gestión (intermedia): g4, 2026-10-12, 2026-10-16
      Bloque V Gestión (cierre) :g5, 2026-12-21, 2026-12-31

      section Lectivo
      Bloque I Lectivo (9 semanas) :l1, 2026-03-16, 2026-05-15
      Bloque II Lectivo (9 semanas) :l2, 2026-05-25, 2026-07-24
      Bloque III Lectivo (9 semanas):l3, 2026-08-10, 2026-10-09
      Bloque IV Lectivo (9 semanas) :l4, 2026-10-19, 2026-12-18

Basado en RM 501-2025-MINEDU [1][12][17]. Total: 36 semanas lectivas + 8 semanas de gestión.

Diagrama 3: Proceso de matrícula

   flowchart TD
      A[Inicio del proceso de matrícula] --> B{¿Primera vez\nen el SEP?}

      B -->|Sí| C{¿6 años o menos\nal 31 de marzo?}
      C -->|Sí| D[Presentar DNI\nrepresentante + estudiante]
      D --> E[Llenar Ficha Única\nde Matrícula FUM]
      C -->|No| F[Prueba de ubicación\no convalidación/revalidación]
      F --> E

      B -->|No| G{¿Continúa en\nla misma IE?}
      G -->|Sí| H[Comunicar continuidad\nal directivo]
      G -->|No| I{¿Traslado o\nreincorporación?}

      I -->|Traslado| J[Solicitar traslado;\nIE destino registra\nen SIAGIE en 72h]
      I -->|Reincorporación| K[Indicar código\nde estudiante]

      H --> L[Director asigna\nvacante]
      E --> L
      J --> L
      K --> L

      L --> M[Registro en SIAGIE:\ngeneración/actualización\ncódigo estudiante]
      M --> N[Entrega gratuita\nde copia de FUM]
      N --> O[Matrícula completada]

      O --> P{¿Exoneración\nde área?}
      P -->|Sí| Q[Solicitar al director\ndurante proceso\nEducación Religiosa/Física]
      P -->|No| R[Fin del proceso]
      Q --> R

Basado en RM 010-2026-MINEDU [6][7][14][18][27].

Diagrama 4: Trayectoria del estudiante

   flowchart LR
      A([Ingresa al SEP\nFUM creada]) --> B[Inicial\nCiclos I-II\nPromoción automática]
      B --> C[Primaria\n1° a 6° grado\nCiclos III-V]
      C --> D[Secundaria\n1° a 5° grado\nCiclos VI-VII]
      D --> E([Concluye EB\nCertificado de Estudios])

      C -->|Al cierre de cada año| F{Situación final\nSIAGIE}
      D -->|Al cierre de cada año| F

Deep Research by TinyFish
      F -->|PRO| G[Promovido\nSiguiente grado]
      F -->|RR| H[Recuperación\npedagógica\nenero-febrero]
      F -->|PER| I[Permanece\nen el grado]

      H --> J{¿Supera\nrecuperación?}
      J -->|Sí| G
      J -->|No| I

      G --> C
      G --> D
      I -->|Mismo grado| C
      I -->|Mismo grado| D

      K([Traslado\nentrante]) -->|72h registro\nSIAGIE| C
      K -->|72h registro\nSIAGIE| D
      C -->|Traslado saliente| L([Otra IE])
      D -->|Traslado saliente| L

      M([Reincorporación\ntras interrupción]) --> C
      M --> D

Basado en RM 010-2026-MINEDU y RVM 094-2020-MINEDU [6][21][27][33].

Diagrama 5: Organización curricular del CNEB

   graph TD
      A[PERFIL DE EGRESO\nAprendizajes al término de la EB] --> B[ENFOQUES TRANSVERSALES\n7 enfoques: derechos, inclusivo,

   intercultural,\nigual género, ambiental, bien común, excelencia]
      A --> C[ÁREAS CURRICULARES\n11 áreas en EBR + TOE]

      C --> D[COMPETENCIAS\n31 total: 29 en áreas + 2 transversales]

      D --> E[CAPACIDADES\n2 a 6 por competencia\nRecursos del estudiante]

      D --> F[ESTÁNDARES DE APRENDIZAJE\nDescripción por ciclo\nNivel esperado al finalizar cada ciclo]

      F --> G[DESEMPEÑOS\nPor grado o edad\nActuaciones observables]

      G --> H[CRITERIOS DE EVALUACIÓN\nReferente docente para juzgar\nel nivel de desarrollo]

      H --> I[EVIDENCIAS\nProducciones o actuaciones\ndel estudiante]

      I --> J[INSTRUMENTOS DE EVALUACIÓN\nRúbricas, listas de cotejo,\nregistros anecdóticos]

      J --> K[CONCLUSIÓN DESCRIPTIVA\nJuicio docente escala AD/A/B/C]

Basado en CNEB (RM 281-2016), RVM 094-2020 y guía de evaluación MINEDU [3][20][25][28][31].

Diagrama 6: Planificación pedagógica

   flowchart TD
      A[CNEB + Programas Curriculares\nCompetencias, estándares, desempeños] --> B[PCIE/PCI\nDiversificación institucional]
      B --> C[Programación Curricular Anual\nDocente por área/grado]
      C --> D[Unidad Didáctica\nSituación significativa\nCompetencias + sesiones]
      D --> E[Sesión de Aprendizaje\nPropósito, secuencia, evaluación]

      D --> F[Criterios de evaluación\nde la unidad]

Deep Research by TinyFish  29/46
      F --> G[Evidencias esperadas\nde la unidad]
      G --> H[Instrumentos de evaluación\nRúbricas, listas de cotejo]

      E --> I[Desarrollo en aula]
      I --> J[Registro Auxiliar del Docente\nEvidencias, observaciones]
      J --> K[Informe de Progreso\npor periodo]
      K --> L[Registro en SIAGIE\nNivel AD/A/B/C + conclusión\nhasta 350 caracteres]

      C -->|Remisión digital a UGEL\nantes de 2ª semana lectiva| M[UGEL]

Basado en CNEB, RVM 094-2020, RM 239-2025 [20][23][25][32].

Diagrama 7: Proceso de evaluación

   flowchart TD
      A[Competencia del CNEB\npor grado] --> B[Criterios de evaluación\nDocente los define\norientado por desempeños]
      B --> C[Situación de aprendizaje\ny evaluación]
      C --> D[Evidencias del estudiante\nProducciones o actuaciones]
      D --> E[Instrumento de evaluación\nRúbrica / lista de cotejo /\nregistro anecdótico]
      E --> F[Valoración\nContraste evidencia vs. criterio]
      F --> G[Conclusión descriptiva\njuicio docente\n SIAGIE: hasta 350 chars]
      G --> H[Nivel de logro\nAD / A / B / C]

      H --> I{¿Fin de año\nlectivo?}
      I -->|No| J[Retroalimentación\nal estudiante\nContinúa aprendizaje]
      J --> C

      I -->|Sí| K[Nivel del último\nperiodo = nivel anual\nNO se promedia]
      K --> L{Situación final\nsegún criterios\nde grado y ciclo}
      L -->|Cumple criterios| M[PRO\nPromovido]
      L -->|Análisis colegiado| N[PER\nPermanece]
      L -->|No cumple| O[RR\nRequiere recuperación]
      O --> P[Recuperación\nenero-febrero]
      P --> Q{¿Supera?}
      Q -->|Sí| M
      Q -->|No| N

      M --> R[Acta de evaluación\nfinal en SIAGIE]
      N --> R

Basado en RVM 094-2020, RVM 048-2024, Guía de evaluación MINEDU [20][21][25][33][35].

Diagrama 8: Control de asistencia

   flowchart TD
      subgraph Asistencia Estudiantes
          A[Docente registra\nasistencia diaria\npor sección] --> B[Registro Auxiliar\nde Aula]
          B --> C[Consolidado mensual\nen SIAGIE]
          C --> D{¿Inasistencias\nprolongadas?}
          D -->|Sí 60 días| E[Posible retiro\npor el Director]
          D -->|No| F[Seguimiento tutor\nComunicación familia]
      end

      subgraph Asistencia Docentes
          G[Docente/auxiliar\nasiste a IE] --> H[Formato 01\nRegistro diario\nhoras pedagógicas]
          H --> I[Formato 02\nConsolidado mensual]
          I --> J[Director informa\na UGEL fin de mes\nInasistencias y tardanzas]
          J --> K[Descuentos y sanciones]

Deep Research by TinyFish                                                                                              30/46
          I --> L[UGEL Formato 03\nsemestral a DRE]
          L --> M[DRE Formato 04\ntrimestral a MINEDU]
      end

      N[Director es responsable\ndel control de asistencia\ndel personal] --> G

Basado en norma de control de asistencia docente y RM 010-2026 [9][13].

Diagrama 9: Gestión documental

   flowchart TD
      subgraph Inicio del año
          A[PAT + Calendarización] -->|Remitir a UGEL\nantes de 2ª semana lectiva| B[UGEL]
          C[PEI / RI / PCIE] --> D[Archivo institucional]
          E[Nómina de matrícula] -->|SIAGIE| F[MINEDU/UGEL]
          G[FUM] -->|Entregar copia gratuita| H[Familia]
      end

      subgraph Durante el año
          I[Registro Auxiliar Docente] --> D
          J[Libro de Incidencias] --> D
          K[Informe de Progreso\npor periodo] -->|Entrevista| H
          L[Reportes SíseVe] -->|Portal SíseVe| M[UGEL/DRE]
          N[Formato 02 asistencia docente] -->|Mensual| B

      end

      subgraph Cierre del año
          O[Actas de Evaluación Final] -->|SIAGIE| F
          P[Certificados de Estudios] -->|A solicitud| H
          Q[Constancias de matrícula\ny logros] -->|A solicitud| H
          R[Balance del año\nRendición de cuentas] --> D

      end

Basado en RM 501-2025, RM 010-2026, RVM 094-2020, DS 004-2018 [1][6][12][21][24][35].

Diagrama 10: Relación IE — UGEL — DRE — MINEDU

   graph TB
      MINEDU["MINEDU\nÓrgano rector y normativo\nAdministra SIAGIE\nAprueba políticas y normas"]
      DRE["DRE\nGestión regional\nSupervisa UGEL\nRecibe Formato 04 trim."]
      UGEL["UGEL\nGestión local\nAutoriza, registra, supervisa IE\nRecibe informes y nóminas\nAprueba rectificaciones de

   actas\nSeguimiento SíseVe"]
      IE["IE\nInstancia de gestión\nEjecuta el currículo\nRegistra en SIAGIE\nRemite documentos"]

      MINEDU -->|Normas técnicas\nCalendario escolar\nCNEB\nSIAGIE| DRE
      DRE -->|Lineamientos regionales\nSupervisión| UGEL
      UGEL -->|Autorización\nMonitoreo\nAcompañamiento| IE

      IE -->|PAT + Calendarización\nbefore 2ª semana| UGEL
      IE -->|Formato 02 mensual\nasistencia docente| UGEL
      IE -->|Nóminas y actas\nen SIAGIE| UGEL
      IE -->|Casos SíseVe| UGEL

      UGEL -->|Formato 03 semestral| DRE
      DRE -->|Formato 04 trimestral| MINEDU

      UGEL -->|Intervención excepcional\nRectificación de actas| IE

Deep Research by TinyFish                                                                                                 31/46
Basado en Ley 28044, DS 011-2012-ED, norma de asistencia docente, RM 010-2026 [5][7][9][13][35].

Diagrama 11: Relación entre gestión interna y SIAGIE

   flowchart LR
      subgraph GESTIÓN INTERNA DE LA IE
          A[Sistema SGE propio\no procesos manuales]
          A --> B[Matrícula interna\nApoderados, pagos,\ncondiciones privadas]
          A --> C[Planificación curricular\nUnidades, sesiones]
          A --> D[Evaluación interna\nRegistros auxiliares\nlibretas internas]
          A --> E[Comunicación con familias\nNotas, citaciones,\ninformes detallados]
          A --> F[Gestión financiera\nPensiones, cuotas]
          A --> G[Convivencia interna\nLibro de Incidencias]
          A --> H[Control asistencia\nFormatos 01/02 docentes]
      end

      subgraph SIAGIE - REGISTRO OFICIAL
          S1[FUM y matrícula oficial]
          S2[Nóminas de matrícula]
          S3[Asistencia mensual estudiantes]
          S4[Niveles de logro y conclusiones\npor competencia por periodo]
          S5[Actas de evaluación final]
          S6[Traslados]
          S7[Certificados y constancias oficiales]

      end

      B -->|Exportar/subir manualmente\nSin API pública| S1
      B --> S2
      D -->|Niveles AD/A/B/C\n+ conclusiones 350 chars| S4
      S4 --> S5
      S5 --> S7

      G -->|Portal externo| SV[SíseVe]

      style SIAGIE fill:#e8f4f8
      style GESTIÓN fill:#f8f4e8

Basado en SIAGIE, RM 010-2026, RVM 094-2020, DS 004-2018 [4][6][22][24][36][39].

Diagrama 12: Cierre del año escolar

   flowchart TD
      A[Bloque V Gestión\n21-31 diciembre 2026] --> B[Verificar todos los periodos\nevaluativos CERRADOS\nsin alertas en SIAGIE]

      B --> C[Revisar reporte preliminar\nPRO/PER/RR según\nRVM 048-2024]

      C --> D{¿Consistencias\ncorrectas?}
      D -->|No| E[Corregir inconsistencias\nnóminas, traslados,\ncalificaciones]
      E --> B
      D -->|Sí| F[Generar Acta Oficial\nde Evaluación Final\npor sección]

      F --> G[Aprobar Acta en SIAGIE\nSe bloquea edición directa]

      G --> H{¿Error en\nel acta?}
      H -->|Sí| I[Trámite de Rectificación\nde Acta con UGEL]
      I --> G
      H -->|No| J[Cerrar Fase Regular\nen SIAGIE]

Deep Research by TinyFish  32/46
      J --> K{¿Estudiantes\nen situación RR?}
      K -->|Sí| L[Mantener abierta\nFase de Recuperación\nenero-febrero 2027]
      L --> M[Recuperación pedagógica:\npresencial o carpetas]
      M --> N[Aprobar actas\nde recuperación]
      N --> O[Cerrar Fase\nde Recuperación]
      K -->|No| O

      O --> P[Ejecutar CERRAR\nAño Escolar 2026]
      P --> Q[Activar Año Escolar 2027]

      P --> R[Emisión de certificados\ny constancias]
      P --> S[Balance institucional\nRendición de cuentas]
      P --> T[Preparación preliminar\ndel siguiente año]

Basado en RM 501-2025-MINEDU, RVM 094-2020, RVM 048-2024, Instructivo SIAGIE [12][21][35].

## Requisitos para un sistema escolar

12. MATRIZ DE REQUISITOS FUNCIONALES PARA UN SGE
PRIVADO

12.1 Principios de diseño derivados de la normativa

Antes de los módulos, se establecen los principios normativos que condicionan el diseño:

   1. La evaluación es por competencias, no por área ni por promedio. El nivel anual es el del último
   periodo, no un promedio [21].
   2. La escala AD/A/B/C es la única autorizada. No se pueden usar calificaciones numéricas en
   EBR [11][28].
   3. El SIAGIE no tiene API pública. La exportación es manual mediante archivos [39].
   4. Un estudiante puede tener varios responsables/apoderados. La FUM registra al representante
   legal [6]; la gestión interna puede incluir múltiples apoderados.
   5. Un apoderado puede tener varios estudiantes en la misma o diferente IE.
   6. La evaluación no puede condicionarse al pago (Ley 27665) [39].
   7. La FUM y la constancia de matrícula no pueden retenerse por deuda [13].
   8. Las IE privadas tienen un período de transición normativa (DS 005-2021 derogado, nuevo
   reglamento en proyecto). El SGE debe poder adaptarse a cambios normativos.

12.2 Módulos funcionales y procesos

MÓDULO 1: PERSONAS Y RELACIONES

Justificación normativa: La FUM documenta datos del estudiante y su representante legal [6]. La
gestión de múltiples apoderados y relaciones es una necesidad operativa que el SIAGIE no cubre
internamente.

Proceso                                Obligatorio/Interno                   Fundamento

Registro de estudiante (datos FUM)     Obligatorio                           RM 010-2026 [6]

Registro de apoderados / responsables  Interno (obligatorio operativamente)  RM 010-2026 [6]

Deep Research by TinyFish                                                                        33/46
Relación estudiante apoderado (N:M)              Interno                           Necesidad operativa
                                                                                   Necesidad operativa
Relación apoderado múltiples estudiantes         Interno                           RM 010-2026 [6]

Tipo de vínculo (padre, madre, apoderado, tutor  Interno                           Buena práctica
legal)
                                                                                   RM 010-2026 / SIAGIE [13]
Autorización de apoderado (quién puede recoger, Interno                            RM 010-2026 [14][18]
tomar decisiones)

Historial de cambios de datos (correcciones FUM) Obligatorio

Gestión de identidad: DNI, CE, otros documentos Obligatorio

Datos del estudiante (mínimos de FUM): nombre completo, DNI o documento de identidad, fecha de
nacimiento, sexo, código de estudiante SIAGIE, grado, sección, IE [6][13].

Datos del apoderado: nombre completo, DNI, relación con el estudiante, datos de contacto,
autorización de acceso al portal.

Reglas de negocio:

• Un estudiante debe tener al menos un representante legal registrado.
• El DNI del estudiante debe ser único en el sistema.
• El código SIAGIE del estudiante, una vez asignado, acompaña toda la trayectoria.
• Los cambios de datos deben quedar registrados con fecha y usuario que los realizó.

MÓDULO 2: MATRÍCULA Y VACANTES

Justificación normativa: RM 010-2026-MINEDU [6][7][14][18].

Proceso                                   Obligatorio/Interno                      Fundamento
                                          Interno con restricción legal            RM 010-2026, Ley 32289 [6]
Gestión de vacantes por grado, sección y  Obligatorio                              Ley 32289 [6][7]
año                                       Obligatorio                              RM 010-2026 [6][14]

Asignación mínima de 2 vacantes para
discapacidad por aula

Proceso de primera matrícula

Continuidad (ratificación de matrícula)   Interno con comunicación formal          RM 010-2026 [18]
Matrícula regular y excepcional           Obligatorio                              RM 010-2026 [14]

Traslado (ingreso y salida)               Obligatorio (registro en SIAGIE en 72h)  RM 010-2026 [13][27]
Reincorporación                           Obligatorio                              RM 010-2026 [27]

Exoneración de áreas (Religión / Ed. Física) Obligatorio (solo durante matrícula)  RM 010-2026 [14]
                                                                                   RM 010-2026 [6]
Generación y emisión de FUM               Obligatorio

Nómina de matrícula exportable a SIAGIE Obligatorio                                RM 010-2026 [38]

Comunicación de condiciones, montos y     Obligatorio para privadas                RM 010-2026 / Proyecto Reglamento RM
RI a familias 30 días antes                                                        307-2026 [18][41]

Gestión de cobros de matrícula (cuota de  Interno (con restricciones legales)      Ley 26549 / Proyecto Reglamento [41]
ingreso, matrícula, pensión)

Deep Research by TinyFish                                                                                      34/46
Validaciones:

• No permitir matrícula en más de un grado activo simultáneamente.
• Validar edad normativa (al 31 de marzo del año de solicitud) con advertencia, no como bloqueo [14]
.
• Alertar cuando se superan las vacantes disponibles.
• Asegurar que se cumplan las 2 vacantes mínimas para discapacidad por aula [6].
• No condicionar entrega de FUM ni constancia de matrícula a pagos [13].

MÓDULO 3: ORGANIZACIÓN ACADÉMICA

Justificación normativa: CNEB, RVM 094-2020, programas curriculares [3][10][19][31].

Proceso                                         Obligatorio/Interno                   Fundamento

Gestión de años escolares                       Obligatorio                           RM 501-2025 [1]

Gestión de niveles, ciclos y grados             Obligatorio                           CNEB / DS 011-2012 [5][31]

Gestión de secciones (con tutor, turno, aula,   Interno                               Práctica operativa [39]
vacantes)

Catálogo de áreas curriculares por              Obligatorio (derivado del CNEB)       CNEB / RM 281-2016 [10][30]
nivel/grado/ciclo

Catálogo de competencias por                    Obligatorio (derivado del CNEB)       CNEB [10][28]
área/nivel/grado

Catálogo de capacidades por competencia         Interno (referencia pedagógica)       CNEB [20]

Estándares de aprendizaje por ciclo             Interno (referencia pedagógica)       CNEB [20]

Desempeños por grado                            Interno (referencia pedagógica)       CNEB [20]

Calendarización del año escolar y periodos      Obligatorio (con remisión a UGEL)     RM 501-2025 / RM 239-2025 [12][23]
evaluativos

Gestión de semanas lectivas y de gestión        Obligatorio                           RM 501-2025 [12]

Asignación de docentes por sección/área         Interno                               Práctica operativa

Validaciones:

• El catálogo de competencias debe respetar el CNEB; las privadas pueden agregar competencias
pero no eliminar las del CNEB [28].

• El número mínimo de horas por nivel debe respetarse: Inicial 900h, Primaria 1100h, Secundaria
1200h [9].

• Los periodos evaluativos deben estar alineados con la calendarización.

MÓDULO 4: PLANIFICACIÓN CURRICULAR Y PEDAGÓGICA

Justificación normativa: CNEB, RVM 094-2020, programas curriculares [20][25][32].

Proceso                                         Obligatorio/Interno                              Fundamento
Programación curricular anual por docente/área  Interno (obligatoria en la práctica)             Derivado del CNEB [3]

Deep Research by TinyFish                                                                                               35/46
Gestión de Unidades Didácticas              Interno                               RVM 094-2020 / CNEB [32]
Sesiones de aprendizaje                     Interno                               Práctica docente [32]
Criterios de evaluación por unidad/área     Interno                               RVM 094-2020 [20]
Instrumentos de evaluación                  Interno                               RVM 094-2020 [20]
Plan Tutorial de Aula (PTA)                 Obligatorio por sección               RVM 212-2020 [37]

MÓDULO 5: EVALUACIÓN POR COMPETENCIAS

Justificación normativa: RVM 094-2020-MINEDU, modificada por RVM 048-2024-MINEDU [2][25][26].

Proceso                                     Obligatorio/Interno                   Fundamento
                                            Obligatorio                           RVM 094-2020 [25]
Registro de nivel de logro por
estudiante-competencia-periodo
(AD/A/B/C)

Registro de conclusión descriptiva (hasta   Obligatorio                           RVM 094-2020 / SIAGIE [11][21]
350 chars)

Generación del Informe de Progreso por      Obligatorio                           RVM 094-2020 [20][21]
periodo

Cálculo de situación final según criterios de Obligatorio                         RVM 094-2020 / RVM 048-2024 [21][33][35]
grado/ciclo

Generación de acta de evaluación            Obligatorio                           RVM 094-2020 [38]
exportable a SIAGIE

Registro de recuperación pedagógica         Obligatorio                           RVM 094-2020 [33]
                                            Interno                               RM 501-2025 [12]
Evaluación diagnóstica (inicio del año, no
calificada)                                 Obligatorio                           RM 010-2026 [14]

Gestión de exoneración de áreas

Libreta escolar con niveles AD/A/B/C        Interno (obligatorio en la práctica)  RVM 094-2020 [39]
                                            Obligatorio (refleja lógica SIAGIE)   Instructivo SIAGIE [35]
Bloqueo de edición post-aprobación de
acta

Validaciones y reglas de negocio:

   • Solo se pueden usar los valores AD, A, B, C (no numéricos, no vacíos en el acta) [11][28].
   • El nivel anual de un área es el del último periodo, no un promedio [21].
   • Para efectos de SIAGIE: el nivel del área se consolida a partir de las competencias [11].
   • Las competencias transversales no se incluyen en el cálculo de promoción [21].
   • El cálculo de "mitad de competencias" con número impar sigue la regla oficial [21][33].
   • La evaluación no puede condicionarse al pago [39].
   • Registro de observaciones generales del estudiante como campo separado de la conclusión
   descriptiva [11].
Proceso de exportación a SIAGIE:

Deep Research by TinyFish                                                                                         36/46
• Generar archivo con formato validado (DNI, fecha nacimiento, sexo, situación, niveles) [39].
• El archivo se sube manualmente al portal SIAGIE (sin API) [39].
• Validar antes del envío: consistencia de nóminas, traslados, calificaciones [35].

MÓDULO 6: ASISTENCIA

Justificación normativa: RM 010-2026, norma de control de asistencia docente [9][13].

Proceso                                          Obligatorio/Interno                            Fundamento

Registro diario de asistencia de estudiantes     Obligatorio                                    Práctica derivada normativa [9]
por sección

Registro de tardanzas y justificaciones          Interno                                        Práctica operativa

Alertas por inasistencias prolongadas            Obligatorio (retiro posible)                   RM 010-2026 [13]
(umbral 60 días)

Comunicación automática a apoderados             Interno                                        Buena práctica

Reporte mensual de asistencia exportable a       Obligatorio                                    SIAGIE [22]
SIAGIE

Registro de asistencia del personal docente      Obligatorio (IE públicas, referente privadas)  Norma asistencia docente [9]
(Formato 01)

Consolidado mensual de asistencia docente        Obligatorio (IE públicas)                      Norma asistencia docente [9]
(Formato 02)

MÓDULO 7: TUTORÍA Y CONVIVENCIA

Justificación normativa: RVM 212-2020, DS 004-2018, DS 021-2026, RM 383-2025 [24][36][37].

Proceso                                          Obligatorio/Interno             Fundamento
Gestión del Plan Tutorial de Aula (PTA)          Obligatorio                     RVM 212-2020 [37]

Registro de sesiones de tutoría grupal e         Interno                         RVM 212-2020 [37]
individual

Registro de Libro de Incidencias de convivencia  Obligatorio                     DS 004-2018 / RM 383-2025 [24][36]
Tipos de incidencia: disciplina vs. violencia    Obligatorio distinguirlos       DS 021-2026 / DS 004-2018 [36]

Alertas de riesgo y derivación                   Obligatorio (detección)         RVM 212-2020 [37]
Integración con SíseVe (referencia de casos)     Obligatorio registro en SíseVe  DS 004-2018 / RM 383-2025 [24][36]

Citaciones a familias                            Interno                         Práctica operativa [39]
Registro de medidas correctivas                  Interno                         DS 021-2026 [36]

Gestión del comité de TOE                        Interno                         RVM 212-2020 [37]

Validación: El registro de un incidente de violencia debe generar alerta para reporte en SíseVe; el
registro en el Libro de Incidencias no reemplaza al reporte en SíseVe [36].

MÓDULO 8: GESTIÓN DOCUMENTAL

Deep Research by TinyFish                                                                                                     37/46
Proceso                                     Obligatorio/Interno                   Fundamento
Generación y almacenamiento de FUM          Obligatorio                           RM 010-2026 [6]
Generación de constancias de matrícula      Obligatorio a pedido                  RM 010-2026 / RM 452-2025 [13]
Generación de Informes de Progreso          Obligatorio                           RVM 094-2020 [20][21]
Generación de actas de evaluación           Obligatorio                           RVM 094-2020 [25][35]
Generación de certificados de estudios      Obligatorio a pedido                  DS 011-2012-ED [22]
Gestión de documentos de traslado           Obligatorio                           RM 010-2026 [27]
Archivo digital de instrumentos de gestión  Interno                               Ley 28044 [8]
(PEI, PAT, RI, PCIE)
Repositorio de productos de semanas de      Obligatorio (disponible para UGEL)    RM 239-2025 [23]
gestión
Exportación de archivos para SIAGIE         Obligatorio                           RM 010-2026 / RVM 094-2020 [38][39]
(nóminas, actas, asistencia)

MÓDULO 9: COMUNICACIÓN CON FAMILIAS

Justificación normativa: No hay norma específica que regule el canal de comunicación, pero la
entrega de informes de progreso, citaciones y notificaciones está establecida
normativamente [20][21][37].

Proceso                                     Obligatorio/Interno                   Fundamento

Portal/acceso de apoderado a notas y        Interno                               Buena práctica [39]
asistencia

Envío de Informe de Progreso                Obligatorio (entrevista con familia)  RVM 094-2020 [20]

Citaciones y seguimiento de asistencia a    Interno                               RVM 212-2020 [37]
reuniones

Alertas de inasistencias                    Interno                               Práctica operativa

Comunicación de condiciones de matrícula Obligatorio para privadas                RM 010-2026 / Proyecto Reglamento
30 días antes                                                                     [18][41]

Gestión de pagos y cronograma de            Interno                               Ley 26549 [39]
pensiones

Regla importante: el acceso de apoderados al sistema no puede condicionar el acceso a la información
académica (notas, asistencia) al pago de pensiones [39].

MÓDULO 10: GESTIÓN FINANCIERA (específica para IE privadas)

Justificación normativa: Ley 26549, Proyecto Reglamento RM 307-2026-MINEDU [5][41].

Proceso                                     Obligatorio/Interno                   Fundamento

Gestión de conceptos cobrables (cuota de    Interno (con restricciones legales)   Ley 26549 / Proyecto Reglamento [41]
ingreso, matrícula, pensión)

Generación de cronograma de pensiones       Interno                               Práctica operativa [39]

Deep Research by TinyFish                                                                                            38/46
Registro de pagos y morosidad              Interno                          —
                                                                            Proyecto Reglamento (Anexo I) [41]
Regla de devolución proporcional de cuota  Obligatorio cuando corresponda   Normas SUNAT [39]
de ingreso                                                                  Ley 27665 [39]

Emisión de comprobantes (factura           Obligatorio
electrónica SUNAT)

Separación de gestión financiera y evaluación Obligatorio
(no condicionar)

MÓDULO 11: REPORTES E INDICADORES

Reporte / Indicador                                        Tipo             Fundamento
                                                                            RVM 094-2020 [25]
Distribución de niveles de logro por competencia, área,    Pedagógico
grado, sección                                                              RVM 094-2020 [21]
                                                                            RM 010-2026 [6]
% estudiantes PRO/PER/RR al cierre                         Normativo        SIAGIE [22]
                                                                            RM 501-2025 [12]
Nómina de matrícula por grado/sección                      Normativo        Norma asistencia [9]
                                                                            Norma asistencia [9]
Asistencia mensual de estudiantes (exportable a SIAGIE)    Normativo        DS 004-2018 [24]
                                                                            RVM 094-2020 [33]
Días lectivos y de gestión cumplidos vs. mínimos           Normativo        CGE 2 (referente) [40]
                                                                            Ley 32289 [6]
Horas efectivas de trabajo pedagógico                      Normativo        RM 010-2026 / RVM 094-2020 [38]

Inasistencias y tardanzas docentes                         Normativo

Incidencias de convivencia por tipo, periodo, actor        Gestión interna

% estudiantes que superaron recuperación                   Pedagógico

Tasa de retención                                          Gestión interna

Vacantes disponibles vs. asignadas (incluye discapacidad) Normativo

Reporte exportable para SIAGIE (nóminas, actas, asistencia) Normativo

12.3 Tipos de usuario y responsabilidades

Tipo de usuario                     Acceso                                  Responsabilidades principales
Director                            Acceso total
                                                                            Configuración, matrícula, aprobación de actas,
Subdirector                         Acceso pedagógico amplio                reportes a UGEL, gestión de usuarios
Docente                             Acceso a sus secciones/áreas
                                                                            Supervisión docente, gestión curricular
Tutor                               Acceso a su sección
                                                                            Registro de asistencia y evaluación de sus
Auxiliar                            Acceso asistencia                       estudiantes
Secretaría / Administrativo         Acceso documental y matrícula
Responsable de convivencia          Acceso a módulo de convivencia          Tutoría, incidencias, citaciones, informe de
                                                                            progreso (colabora)

                                                                            Apoyo en registro de asistencia

                                                                            FUM, constancias, traslados, archivos

                                                                            Libro de Incidencias, casos, derivaciones

Deep Research by TinyFish                                                                                                   39/46
Apoderado / Familia          Portal restringido (solo lectura)             Consulta de notas, asistencia, pagos; recepción de
Especialista UGEL (externo)  No tiene acceso directo al SGE                comunicaciones

                                                                           Recibe exportaciones

12.4 Relaciones entre módulos

Personas y Relaciones
   (base de todos los módulos)

Matrícula Organización Académica

Asistencia  Evaluación

Gestión Documental Comunicación con Familias

Reportes

      Exportación SIAGIE

Dependencias críticas:

   • El módulo de Evaluación requiere el catálogo de Competencias del CNEB (Organización Académica).
   • El cálculo de situación final (PRO/PER/RR) requiere todos los periodos cerrados.
   • La exportación a SIAGIE requiere que Matrícula y Evaluación estén completos y consistentes [35].
   • El módulo de Convivencia es independiente pero debe alertar al módulo de Comunicación.
   • Gestión Financiera NO debe bloquear el acceso a Evaluación ni a la entrega de documentos
   académicos [39].

12.5 Procesos que dependen de SIAGIE vs. procesos exclusivamente
internos

Proceso                                Depende de SIAGIE                   Exclusivamente interno
Código de estudiante                   Sí (SIAGIE genera y es el oficial)  —
FUM (emisión)                          Sí (se genera en SIAGIE)            —
Nóminas de matrícula                   Sí (se registran/exportan)          —
Asistencia mensual oficial             Sí (se registra)                    —
Niveles de logro y conclusiones        Sí (se registran por periodo)       —
descriptivas
Actas de evaluación final              Sí (se generan y aprueban)          —
Cierre del año escolar                 Sí (proceso secuencial)             —
Certificados de estudios (desde 2013)  Sí                                  —
Constancias de logros                  Sí                                  —
Traslados                              Sí                                  —
Planificación curricular (unidades,    —                                   Sí
sesiones)

Deep Research by TinyFish                                                                          40/46
Gestión de pensiones y pagos             —                                         Sí
Comunicación interna con familias        —                                         Sí
Portal de apoderados                     —                                         Sí
Informe de progreso detallado (libreta)  Parcial (niveles y conclusiones van a     El formato y distribución es interno
                                         SIAGIE)
Control de asistencia docente (Formato   —                                         Sí (con reporte externo a UGEL)
01/02)
Libro de Incidencias de convivencia      —                                         Sí (SíseVe es sistema externo separado)
Gestión de semanas de gestión y PAT      —                                         Sí
Instrumentos de gestión (PEI, PAT, RI,   —                                         Sí
PCIE)

## Glosario

Término                                  Definición                                                           Fuente
CNEB
Competencia                              Currículo Nacional de la Educación Básica; marco curricular oficial  [3][28]
Capacidad                                desde 2017, aprobado por RM 281-2016
Estándar de aprendizaje
                                         Facultad de combinar capacidades para lograr un propósito en         [20]
Desempeño
Criterio de evaluación                   situaciones determinadas, actuando con sentido ético

Evidencia                                Recurso (conocimientos, habilidades, actitudes) que el estudiante [20]
Instrumento de evaluación                utiliza para actuar de manera competente
Conclusión descriptiva
                                         Descripción del desarrollo de la competencia en niveles de           [20]
Escala AD/A/B/C
Informe de Progreso                      creciente complejidad; define el nivel esperado al finalizar cada

PRO/PER/RR                               ciclo

                                         Descripción específica y observable de la actuación del estudiante   [20][28]
                                         en un grado o edad; no es exhaustivo

                                         Referente específico para el juicio de valor sobre el nivel de       [20]

                                         desarrollo de las competencias; describe características que debe

                                         demostrar el estudiante

                                         Producción o actuación del estudiante en situaciones definidas       [20][26]
                                         que permite interpretar lo aprendido y el nivel de logro

                                         Estrategia para recoger información sobre evidencias (rúbricas,      [20]

                                         listas de cotejo, registros anecdóticos)

                                         Juicio docente basado en evidencias sobre el desempeño complejo      [20][25][26]
                                         del estudiante respecto a una competencia en un periodo; señala
                                         avances, dificultades y recomendaciones

                                         Escala literal de calificación: AD=Logro destacado, A=Logro          [21][28]
                                         esperado, B=En proceso, C=En inicio

                                         Documento pedagógico que comunica al término de cada periodo         [20][21]
                                         los niveles de logro por competencia; se entrega en entrevista con
                                         la familia

                                         Situaciones finales del estudiante: Promovido, Permanece en el       [21][33]

Deep Research by TinyFish                                                                                                   41/46
                           grado, Requiere Recuperación

 FUM                       Ficha Única de Matrícula; documento que contiene datos             [6][13]
 SIAGIE                    personales del estudiante; lo acompaña toda su trayectoria

 SíseVe                    Sistema de Información de Apoyo a la Gestión de la Institución     [4][6]
 EBR                       Educativa; plataforma del MINEDU para registro administrativo
 IE                        oficial
 UGEL
 DRE                       Sistema Especializado en Reporte de Casos sobre Violencia Escolar; [24][36]
 PEI                       portal virtual del MINEDU
 PAT
 RI                        Educación Básica Regular; comprende los niveles Inicial, Primaria y [5]
 PCIE/PCI                  Secundaria
 PTA
 PTOECE                    Institución Educativa; instancia de gestión del sistema educativo  [5]
 TOE
 CGE                       Unidad de Gestión Educativa Local; instancia de gestión            [5]
 SMD
 SEP                       descentralizada a nivel local
 NAJA
 Semana lectiva            Dirección Regional de Educación; instancia de gestión              [5]
 Semana de gestión
 Código de estudiante      descentralizada a nivel regional

Deep Research by TinyFish  Proyecto Educativo Institucional; instrumento de planificación     [8]

                           plurianual de la IE

                           Plan Anual de Trabajo; instrumento de planificación anual que      [8]

                           incluye calendarización y actividades

                           Reglamento Interno; norma institucional sobre organización,        [8]

                           convivencia y derechos

                           Proyecto Curricular de la Institución Educativa; instrumento de    [8]

                           diversificación curricular

                           Plan Tutorial de Aula; planificación de tutoría por sección        [37]

                           elaborado por el tutor

                           Plan de Tutoría, Orientación Educativa y Convivencia Escolar;      [37]

                           planificación institucional de TOE

                           Tutoría y Orientación Educativa; servicio inherente al currículo de [37]
                           carácter formativo

                           Compromisos de Gestión Escolar; indicadores priorizados para IE [40]
                           públicas (DS 006-2021)

                           Sistema de Matrícula Digital; sistema implementado por MINEDU      [6][27]
                           para IE públicas focalizadas

                           Sistema Educativo Peruano                                          [6]

                           Niño, adolescente, joven o adulto; término usado en la norma de [27]
                           matrícula

                           Semana con atención a estudiantes; actividades de desarrollo       [12][23]
                           curricular

                           Semana sin atención a estudiantes; actividades de planificación,   [23]

                           evaluación y actualización

                           Identificador único generado en SIAGIE al momento de la primera [14]
                           matrícula

                                                                                                        42/46
Traslado                           Cambio de IE durante o antes del inicio del año lectivo   [27]
Reincorporación
Apoderado                          Retorno al SEP tras interrupción de un año lectivo o más  [27]

Representante legal                Persona autorizada por los padres o tutor legal para representar al [6]
                                   estudiante ante la IE

                                   Padre, madre, tutor legal u otro responsable del estudiante menor [14]
                                   de edad ante el SEP

## Bibliografía

N°  Norma / Documento                      Entidad  Fecha       Enlace

1   RM N° 501-2025-MINEDU — Norma          MINEDU   07/11/202 https://www.gob.pe/institucion/minedu/

    Técnica Año Escolar 2026                        5           normas-legales/7380466-501-2025-mine

                                                                du

2   RVM N° 094-2020-MINEDU — Norma de MINEDU        26/04/202 https://www.gob.pe/institucion/minedu/

    Evaluación de Competencias                      0           normas-legales/541161-094-2020-mined

                                                                u

3   Currículo Nacional de la Educación     MINEDU   2016/201 https://minedu.gob.pe/curriculo/pdf/cur

    Básica (CNEB)                                   7           riculo-nacional-2016.pdf

4   SIAGIE — Acceso oficial                MINEDU   —           https://www.gob.pe/73164-acceder-al-si

                                                                stema-de-informacion-de-apoyo-a-la-ges

                                                                tion-de-la-institucion-educativa-siagie

5   RM N° 307-2026-MINEDU — Proyecto       MINEDU   23/05/202 https://cdn.www.gob.pe/uploads/docum

    Reglamento IE Privadas                          6           ent/file/10029898/8176577-rm-n-307-20

                                                                26-minedu.pdf

6   RM N° 010-2026-MINEDU — Norma de MINEDU         07/01/202 https://ugelazangaro.gob.pe/wp-content

    Matrícula                                       6           /uploads/2026/01/RM-N%C2%B0-010-20

                                                                26-MINEDU-Matriculas-escolares.pdf

7   RM N° 010-2026-MINEDU (versión DRE MINEDU       07/01/202 https://drepuno.gob.pe/web/archivos/20

    Puno)                                           6           26/Comunicaciones/Normas/RM%20N%

                                                                C2%BA%20010-2026-MINEDU.pdf

8   Planificación institucional —          MINEDU/Gob.pe —      https://www.gob.pe/62003-sobre-la-plan
                                                                ificacion-institucional
    Instrumentos de gestión

9   Lineamientos control asistencia docente MINEDU  —           https://minedu.gob.pe/normatividad/re

                                                                glamentos/Lineam-SegContTrabDocente

                                                                .php

15  RVM N° 508-2025-MINEDU — Proyecto MINEDU        14/11/202   https://www.gob.pe/institucion/minedu/
                                                    5           normas-legales/7404612-508-2025-mine
    modificación DS 011-2012-ED                                 du

17  Calendarización año escolar 2026       MINEDU/Reposit 2026  https://repositorioeducacion.com/2026/

                                           orio                 01/21/distribucion-y-fechas-para-la-calen

                                                                darizacion-del-ano-escolar-2026

18  Matrícula general                      MINEDU/Gob.pe —      https://www.gob.pe/20776-matricula-ge
                                                                neral

19  Programa Curricular Educación Inicial  MINEDU   2017        https://minedu.gob.pe/curriculo/pdf/pro
                                                                grama-curricular-educacion-inicial.pdf

Deep Research by TinyFish                                                                                   43/46
20  Guía de Evaluación de los Aprendizajes MINEDU    2023       https://www.minedu.gob.pe/educacionb
                                                                asicaespecial/pdf/guia-evaluacion-de-los
    (EBE/CEBE)                                                  -aprendizajes.pdf

21  Orientaciones para la evaluación —  MINEDU/UGEL  2023       https://ugelazangaro.gob.pe/wp-content

    UGEL Azángaro                                               /uploads/2023/12/Orientaciones-para-la-

                                                                evaluacion-05.12.23.pdf

24  DS N° 004-2018-MINEDU —             MINEDU       13/05/201  https://drelm.gob.pe/drelm/wp-content/
                                                     8          uploads/2022/12/DS-N%C2%B0-004-201
    Lineamientos Convivencia Escolar                            8-MINEDU-Lineamientos-de-Convivencia
                                                                -Escolar.pdf

25  RVM N° 094-2020-MINEDU (texto       MINEDU       26/04/202  https://cdn.www.gob.pe/uploads/docum
                                                     0          ent/file/662983/RVMN094-2020-MINEDU
    completo — gob.pe)                                          .pdf

26  RVM N° 094-2020-MINEDU (texto       MINEDU       26/04/202 https://grade.org.pe/creer/archivos/RVM

    completo — GRADE)                                0          N094-2020-MINEDU.pdf

27  RM N° 010-2026-MINEDU (versión GRE MINEDU        07/01/202  https://web.gereducusco.gob.pe/wp-con
                                                     6          tent/uploads/privados-RM010-2026-min
    Cusco)                                                      edu.pdf

31  CNEB — versión 2                    MINEDU       2016/201 https://minedu.gob.pe/curriculo/pdf/cur

                                                     7          riculo-nacional-2016-2.pdf

32  Unidades didácticas — EPP Perú      MINEDU/referenc —       https://epperu.org/unidades-didacticas-
                                        ia                      planificacion-de-la-unidad-didactica

39  Proceso Matrícula — Identicole MINEDU MINEDU     —          https://identicole.minedu.gob.pe/proces

                                                                o-matricula

41  RM N° 307-2026-MINEDU — reseña      Secundaria/anális 2026  https://echecopar.com/minedu-proyecto

    Echecopar                           is                      -reglamento-centros-educativos-privado

                                                                s

Notas finales sobre calidad y verificación

Afirmaciones de alta confianza (fuentes primarias oficiales verificadas):

   • Estructura del CNEB, competencias, escalas de evaluación [3][19][20][25][31]
   • Norma de matrícula RM 010-2026 [6][7][27]
   • Norma técnica año escolar 2026 RM 501-2025 [1][12][17]
   • RVM 094-2020 y su modificación por RVM 048-2024 [2][17][25][26]
   • DS 004-2018 lineamientos convivencia [24]
   • Funciones básicas de SIAGIE [4][13][22]
   • Estado normativo IE privadas (DS 005-2021 derogado, nuevo reglamento en proyecto) [5][41]
Afirmaciones de confianza media (fuentes secundarias o derivadas):

   • Detalles del proceso de cierre de año en SIAGIE [35]
   • Algunas características del Libro de Incidencias y SíseVe [36]
   • Compromisos de Gestión Escolar para IE privadas [40]
   • Semanas de gestión RM 239-2025 [23]

Deep Research by TinyFish                                                                       44/46
Áreas con verificación limitada o en proceso de cambio:

   • El nuevo Reglamento de IE Privadas (RM 307-2026): es un proyecto en consulta, no está vigente.
   Las citas son del proyecto publicado para comentarios [5][41].
   • La modificación del DS 011-2012-ED (RVM 508-2025): también en consulta pública [15][16].
   • Los formatos exactos de algunos documentos (Formato 01, 02) son referenciales del sitio oficial del
   MINEDU pero no están confirmados como los actualmente vigentes para IE privadas [9].
   • Algunos detalles de SIAGIE (límites de caracteres, validaciones específicas) provienen de fuentes
   secundarias o de bajo nivel de confianza [11][35]; se presentan como "documentado en fuentes de
   referencia, no verificado en manual oficial".

Sources

1. https://www.gob.pe/institucion/minedu/normas-legales/7380466-501-2025-minedu
2. https://www.gob.pe/institucion/minedu/normas-legales/541161-094-2020-minedu
3. https://minedu.gob.pe/curriculo/pdf/curriculo-nacional-2016.pdf
4. https://www.gob.pe/73164-acceder-al-sistema-de-informacion-de-apoyo-a-la-gestion-de-la-institucion-educativa-siagie
5. https://cdn.www.gob.pe/uploads/document/file/10029898/8176577-rm-n-307-2026-minedu.pdf
6. https://ugelazangaro.gob.pe/wp-content/uploads/2026/01/RM-N%C2%B0-010-2026-MINEDU-Matriculas-escolares.pdf
7. https://drepuno.gob.pe/web/archivos/2026/Comunicaciones/Normas/RM%20N%C2%BA%20010-2026-MINEDU.pdf
8. https://www.gob.pe/62003-sobre-la-planificacion-institucional
9. https://minedu.gob.pe/normatividad/reglamentos/Lineam-SegContTrabDocente.php
10. https://lia.pe/blog/competencias-y-capacidades-cneb-por-area
11. https://profeya.org/conclusion-descriptiva
12. https://profeya.org/normativa-docente/rm-501-2025-ano-escolar-2026
13.
https://micole.net/pe/articulos/escolarizacion-y-eleccion-de-centro/guia-para-elegir-colegio/siagie-que-es-que-datos-registra-y-como-c
onsultarlo
14. https://identicole.minedu.gob.pe/proceso-matricula
15. https://www.gob.pe/institucion/minedu/normas-legales/7404612-508-2025-minedu
16.
https://actualidad.educacionenred.pe/2025/11/rm-508-2025-minedu-disponen-publicacion-proyecto-decreto-supremo-que-modifica-3
32376.html
17. https://repositorioeducacion.com/2026/01/21/distribucion-y-fechas-para-la-calendarizacion-del-ano-escolar-2026
18. https://www.gob.pe/20776-matricula-general
19. https://minedu.gob.pe/curriculo/pdf/programa-curricular-educacion-inicial.pdf
20. https://www.minedu.gob.pe/educacionbasicaespecial/pdf/guia-evaluacion-de-los-aprendizajes.pdf
21. https://ugelazangaro.gob.pe/wp-content/uploads/2023/12/Orientaciones-para-la-evaluacion-05.12.23.pdf
22. https://colegiosperu.pe/guias/siagie-que-es
23. https://profeya.org/normativa-docente/rm-239-2025-semanas-de-gestion
24.
https://drelm.gob.pe/drelm/wp-content/uploads/2022/12/DS-N%C2%B0-004-2018-MINEDU-Lineamientos-de-Convivencia-Escolar.pdf
25. https://cdn.www.gob.pe/uploads/document/file/662983/RVM_N__094-2020-MINEDU.pdf
26. https://grade.org.pe/creer/archivos/RVM_N__094-2020-MINEDU.pdf
27. https://web.gereducusco.gob.pe/wp-content/uploads/privados-RM010-2026-minedu.pdf

Deep Research by TinyFish  45/46
28. https://profeya.org/cneb
29. https://sigamosaprendiendo.pe/cuantas-competencias-tiene-el-curriculo-nacional-minedu
30.
https://amautaenlinea.com/blog/minedu-que-areas-tiene-el-plan-de-estudios-de-la-ebr-y-cuantas-horas-pedagogicas-se-consideran-e
n-cada-nivel-de-la-ebr
31. https://minedu.gob.pe/curriculo/pdf/curriculo-nacional-2016-2.pdf
32. https://epperu.org/unidades-didacticas-planificacion-de-la-unidad-didactica
33. https://docentesaldiadjf.com/como-se-determina-la-promocion-repitencia-o-recuperacion-de-un-estudiante-en-un-grado
34.
https://micole.net/pe/articulos/escolarizacion-y-eleccion-de-centro/guia-para-elegir-colegio/repetir-de-ano-escolar-en-peru-cuando-pa
sa-y-que-dice-el-minedu
35. https://educativos.pe/como-generar-aprobar-actas-de-evaluacion-siagie-2026-cierre-ano-escolar
36. https://vulfox.dev/blog/disciplina-o-violencia-escolar-siseve
37. https://profeya.org/normativa-docente/rvm-212-2020-tutoria-orientacion-educativa
38. https://tecnomedia.pe/blog/siagie-minedu-software-gestion-escolar
39. https://adiasoft.com/sistema-para-colegios
40. https://webdelmaestrocmf.com/portal/5-compromisos-de-gestion-escolar-2024
41. https://echecopar.com/minedu-proyecto-reglamento-centros-educativos-privados

Deep Research by TinyFish  46/46
