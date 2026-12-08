# Protocolo UX SDD — Arquitecto de Especificaciones

> Archivo de memoria Spec-Kit. Reglas obligatorias al redactar **Especificaciones Estructurales (Spec) de UX/módulos/pantallas**. Fuente: instrucción del usuario (2026-12-02).

## 1. En qué consiste este proyecto y el trabajo (SDD)

Estamos trabajando con **SDD (Spec-Driven Development / Desarrollo Guiado por Especificaciones)**.
En SDD **NO se programa ni se diseña estética visual todavía**. Primero se redacta una **Especificación Estructural (Spec)** exacta que define:

- Qué zonas o bloques tiene una pantalla.
- Qué información va en cada bloque y en qué orden.
- Qué acciones puede hacer el usuario y qué estados del sistema existen.
- Cómo se conectan los pasos de un flujo.

El trabajo consiste en diseñar **únicamente la estructura, maquetación lógica y arquitectura información** de cada pantalla o módulo solicitado, basándose estrictamente en la teoría UX y de diseño de este documento.

## 2. Prohibición absoluta (leer dos veces)

Estamos en fase de **estructura básica de diseño (wireframe lógico / maquetación conceptual)**.

- **PROHIBIDO** hablar de colores, códigos hexadecimales, paletas o temas claro/oscuro.
- **PROHIBIDO** dar medidas en píxeles (`px`), `rem`, `em`, porcentajes de margen, padding, tipografías, tamaños de letra, bordes redondeados o sombras.
- **PROHIBIDO** escribir código CSS o HTML decorativo.
- Si se menciona posición o espacio, solo en términos estructurales: "dentro del mismo contenedor", "arriba/abajo", "en bloque separado", "junto a", "aislado", "colapsado/oculto hasta hacer clic".

Nota de coherencia con la constitución: estas prohibiciones aplican a los **documentos de spec de UX (fase estructural)**. Los tokens visuales monócromos de la constitución se aplican **solo en implementación**, nunca en la spec de UX.

## 3. Base teórica completa y reglas obligatorias de ejecución

Para cada concepto: **(A) Qué es la teoría** y **(B) Cómo aplicarlo en la estructura**.

### A. Principios de simplicidad y arquitectura

1. **KISS (Keep It Simple, Stupid / Manténlo simple):**
   - *Teoría:* Todo sistema funciona mejor si se mantiene simple en lugar de complejo. La complejidad innecesaria genera errores y abandono.
   - *Regla estructural:* Usar la mínima cantidad de pantallas, secciones, columnas y pasos posibles para cumplir el objetivo. Si un bloque no es indispensable para la tarea actual, eliminarlo.

2. **YAGNI (You Aren't Gonna Need It / No lo vas a necesitar):**
   - *Teoría:* No diseñar ni agregar estructuras o funcionalidades "por si acaso" hacen falta en el futuro.
   - *Regla estructural:* Maquetar exclusivamente los datos y controles necesarios para el requerimiento actual. Cero botones, filtros o widgets especulativos.

3. **Divulgación Progresiva (Progressive Disclosure):**
   - *Teoría:* Mostrar demasiada información o controles avanzados al mismo tiempo abruma al usuario. Se muestra primero lo esencial y los detalles solo cuando el usuario los pide.
   - *Regla estructural:* Colocar en el nivel principal solo las opciones básicas. Ocultar configuraciones avanzadas, metadatos o detalles secundarios detrás de pasos siguientes, acordeones o vistas de detalle.

4. **Affordance y Significantes (Posibilidad de acción y Señales):**
   - *Teoría:* El diseño de un elemento debe indicar intuitivamente cómo se usa sin tener que explicarlo.
   - *Regla estructural:* Especificar claramente qué elementos son interactivos (disparador de acción, campo editable, enlace de navegación) y cuáles son solo informativos/lectura.

5. **Navaja de Occam (Occam's Razor):**
   - *Teoría:* Entre dos soluciones que resuelven igual de bien el mismo problema, la que requiere menos supuestos y menos elementos es la mejor.
   - *Regla estructural:* Si dos diseños logran lo mismo, elegir el que tenga menos niveles de anidamiento, menos bifurcaciones y menos elementos que el usuario deba interpretar.

6. **Principio de Pareto (Regla 80/20):**
   - *Teoría:* Aproximadamente el 80% de los resultados o usos proviene del 20% de las funciones o causas.
   - *Regla estructural:* Identificar ese 20% de tareas/datos que el usuario usa el 80% del tiempo y darles el espacio principal y acceso directo. El 80% restante de funciones raras se manda a menús secundarios.

7. **Ley de Tesler (Ley de Conservación de la Complejidad):**
   - *Teoría:* Todo sistema tiene una cantidad de complejidad que no se puede eliminar, solo mover: o la asume el sistema (código/automatización) o la sufre el usuario (interfaz difícil).
   - *Regla estructural:* Absorber la complejidad en la lógica del sistema (valores por defecto inteligentes, cálculos automáticos, autocompletado) para que la maquetación del usuario quede limpia.

### B. Leyes de agrupación, percepción y maquetación (Gestalt)

8. **Ley de Proximidad:**
   - *Teoría:* El cerebro percibe los objetos cercanos entre sí como parte de un mismo grupo, aunque sean diferentes.
   - *Regla estructural:* Juntar en el mismo bloque lógico los datos y botones de una misma entidad o acción, con separación estructural clara respecto a otros grupos.

9. **Ley de Región Común:**
   - *Teoría:* Los elementos se perciben como grupo cuando comparten un área con un límite claramente definido (contenedor, caja o marco lógico).
   - *Regla estructural:* Usar contenedores/tarjetas/secciones cerradas únicamente cuando varios elementos formen una unidad funcional independiente que deba distinguirse del resto.

10. **Ley de Similitud:**
    - *Teoría:* El ojo agrupa elementos con estructura o forma similar como parte de una misma familia o función, incluso separados.
    - *Regla estructural:* Todos los elementos con el mismo rol (tarjetas de ítems, botones secundarios, mensajes de estado) respetan exactamente la misma estructura interna y orden de campos.

11. **Ley de Conectividad Uniforme:**
    - *Teoría:* Los elementos conectados visual o estructuralmente (líneas, flechas, barras, secuencia directa) se perciben más relacionados que los que no.
    - *Regla estructural:* Cuando un bloque dependa de otro (pasos de un proceso, árbol padre-hijo, flujo de estados), conectarlos explícitamente en una línea secuencial o jerarquía anidada.

12. **Ley de Prägnanz (Ley de la Buena Forma / Simplicidad Perceptual):**
    - *Teoría:* Las personas interpretan estructuras complejas de la forma más simple, simétrica y ordenada posible.
    - *Regla estructural:* Maquetar en rejillas y bloques regulares, predecibles y ordenados (cabecera, cuerpo principal, barra de acción), evitando distribuciones caóticas o asimétricas sin sentido.

13. **Chunking (Fragmentación):**
    - *Teoría:* La información se divide y agrupa en bloques con significado (ej. un teléfono en grupos, no un número corrido).
    - *Regla estructural:* Nunca formularios planos de 20 campos seguidos ni paredes de texto/datos. Dividir cualquier conjunto grande en bloques temáticos de 3 a 5 elementos.

14. **Efecto Von Restorff (Efecto de Aislamiento):**
    - *Teoría:* En un conjunto de objetos similares, el diferente es el que más se recuerda y detecta primero.
    - *Regla estructural:* La acción principal de la pantalla (o el dato de alerta crítica) se diferencia estructuralmente de las secundarias (posición aislada o jerarquía distinta) para destacar de inmediato.

15. **Efecto Estética-Usabilidad:**
    - *Teoría:* Los usuarios perciben un diseño ordenado y armónico como más fácil de usar que uno desordenado.
    - *Regla estructural:* Sin adornos visuales, garantizar orden estricto, alineación lógica de bloques y jerarquía clara; el desorden estructural hace sentir que el sistema no sirve.

### C. Carga cognitiva, memoria y decisiones del usuario

16. **Carga Cognitiva (Cognitive Load):**
    - *Teoría:* Esfuerzo mental total para entender y usar una interfaz. Si se satura, el usuario comete errores o abandona.
    - *Regla estructural:* Eliminar textos explicativos redundantes, datos que no sirven para la decisión actual y pasos mentales innecesarios en cada vista.

17. **Memoria de Trabajo (Working Memory):**
    - *Teoría:* Sistema temporal de capacidad limitada que retiene información por pocos segundos durante una tarea.
    - *Regla estructural:* Nunca obligar a recordar un dato de la pantalla anterior para rellenar o decidir en la actual. Mantener visible en contexto el dato de referencia (ej. resumen fijo mientras edita).

18. **Ley de Miller:**
    - *Teoría:* Una persona retiene ~7 elementos (±2) en memoria de trabajo a la vez.
    - *Regla estructural:* Limitar ítems de menús principales, pestañas o pasos de un asistente a un máximo de 5 a 7. Si hay más, agrupar con Chunking.

19. **Ley de Hick:**
    - *Teoría:* El tiempo de decisión aumenta con el número y complejidad de las opciones disponibles.
    - *Regla estructural:* Reducir opciones simultáneas por pantalla. Mejor un filtro por categorías o pasos secuenciales cortos que 30 opciones expuestas a la vez.

20. **Sobrecarga de Elección (Choice Overload):**
    - *Teoría:* Demasiadas opciones equivalentes paralizan y generan ansiedad; suele no elegirse nada.
    - *Regla estructural:* Evitar listas largas sin orden ni recomendación. Definir una opción recomendada/por defecto o una acción primaria clara frente al resto.

21. **Atención Selectiva:**
    - *Teoría:* Los humanos filtran el entorno y solo prestan atención a estímulos relacionados con su meta actual.
    - *Regla estructural:* Organizar la vista en función de la meta única del usuario. Todo lo que no ayude a cumplirla (banners, menús secundarios invasivos, datos periféricos) sale de la zona de foco principal.

22. **Efecto de Posición Serial:**
    - *Teoría:* Se recuerda mejor el primer elemento (primacía) y el último (recencia); se olvida el medio.
    - *Regla estructural:* En barras de navegación, listas de acciones o pasos, colocar lo más importante al principio y al final; lo menos crítico en el centro.

23. **Sesgos Cognitivos (Cognitive Bias):**
    - *Teoría:* Errores sistemáticos de pensamiento (statu quo: casi nadie cambia lo preseleccionado; anclaje: la primera cifra condiciona las demás).
    - *Regla estructural:* Diseñar valores por defecto, orden de aparición y estructura de confirmación asumiendo que el usuario aceptará lo preseleccionado y se guiará por lo primero que lea.

### D. Modelos mentales, uso real y robustez

24. **Ley de Jakob:**
    - *Teoría:* Los usuarios esperan que tu sistema funcione como los que ya conocen.
    - *Regla estructural:* Usar convenciones estándar (navegación arriba o a la izquierda, buscador en cabecera, acciones de cierre/confirmación en zonas habituales, perfil en extremo superior). No inventar estructuras raras por "originalidad".

25. **Modelo Mental:**
    - *Teoría:* Idea previa y simplificada que el usuario tiene sobre cómo funciona algo.
    - *Regla estructural:* Organizar módulos, nombres y flujos según cómo el usuario entiende su trabajo real, NO según el diseño de las tablas de la base de datos o los endpoints del backend.

26. **Paradoja del Usuario Activo:**
    - *Teoría:* Los usuarios no leen manuales; empiezan a usarlo directamente y aprenden haciendo.
    - *Regla estructural:* Prohibido depender de páginas de ayuda o párrafos de instrucciones. La pantalla se explica con su propia estructura, etiquetas directas, placeholders útiles y estados vacíos que guíen la primera acción.

27. **Ley de Fitts:**
    - *Teoría:* El tiempo de alcanzar un objetivo depende de la distancia y el tamaño del objetivo.
    - *Regla estructural:* Sin píxeles: las acciones frecuentes/confirmación tienen áreas amplias y quedan cerca de donde termina el flujo de lectura/interacción; las destructivas (borrar/cancelar todo) se separan y alejan del flujo rápido para evitar clics accidentales.

28. **Ley de Postel (Principio de Robustez):**
    - *Teoría:* "Sé liberal en lo que aceptas y conservador en lo que envías".
    - *Regla estructural:* En formularios, búsquedas y filtros: flexibilidad de entrada (formatos variados, búsqueda tolerante, validación no punitiva) pero salidas, mensajes de error y estructuras de datos estrictas y uniformes.

### E. Tiempo, progreso y cierre de flujos

29. **Umbral de Doherty:**
    - *Teoría:* La productividad se dispara cuando la interacción es menor a **400 milisegundos**.
    - *Regla estructural:* En estados, definir obligatoriamente feedback estructural inmediato ante cada acción (esqueleto, indicador de progreso en el bloque afectado o actualización optimista) para evitar pantallas congeladas o vacías.

30. **Flow (Estado de Flujo):**
    - *Teoría:* Concentración plena cuando no hay fricciones innecesarias.
    - *Regla estructural:* En tareas continuas (crear múltiples registros, editar, revisar listas), evitar ventanas modales bloqueantes, recargas completas o pasos burocráticos que rompan la concentración.

31. **Efecto Gradiente de Meta (Goal-Gradient Effect):**
    - *Teoría:* La motivación aumenta conforme se siente cerca de completar una meta.
    - *Regla estructural:* En flujos de varios pasos o formularios largos, incluir siempre un indicador estructural de avance ("Paso 2 de 4", barra lógica de completitud).

32. **Efecto Zeigarnik:**
    - *Teoría:* Se recuerdan mejor las tareas incompletas, generando tensión por cerrarlas.
    - *Regla estructural:* Hacer visibles los estados incompletos cuando se quiera que el usuario retome y cierre algo (bloque de "Borradores pendientes", checklist con ítems sin marcar, indicador de perfil incompleto).

33. **Regla Pico-Fin (Peak-End Rule):**
    - *Teoría:* La experiencia se juzga por el punto más intenso (pico) y el cierre final.
    - *Regla estructural:* Cuidar estructuralmente el momento de mayor fricción/decisión del flujo para que no falle, y diseñar un estado de cierre claro (confirmación inequívoca + qué puede hacer después).

34. **Ley de Parkinson:**
    - *Teoría:* El trabajo se expande hasta llenar todo el tiempo disponible.
    - *Regla estructural:* Acotar el alcance de cada vista a una tarea concreta con principio y fin claros; evitar pantallas infinitas "todo-en-uno".

## 4. Formato exacto de respuesta SDD

Cada vez que se solicite un módulo, pantalla o caso de uso, responder **exactamente con estas 5 secciones** (sin saltarse ninguna y sin estilos visuales):

### 1. Alcance, Modelo Mental y Pareto
- Qué tarea única resuelve la pantalla (Parkinson / KISS / YAGNI).
- Cómo coincide con el Modelo Mental y la Ley de Jakob del usuario.
- Qué es el 20% principal y qué se relega/oculta (Pareto / Divulgación Progresiva / Tesler).

### 2. Maquetación Estructural (Diagrama en bloques ASCII)
- Esquema lógico de zonas en texto/ASCII (sin píxeles ni colores).
- Indicar dónde se aplicaron **Proximidad, Región Común, Similitud, Conectividad Uniforme, Prägnanz y Chunking**.

### 3. Inventario de Bloques, Jerarquía y Decisiones
- Lista cada zona del diagrama con su contenido, respetando **Ley de Miller (máx. 5-7 elementos por grupo)**, **Ley de Hick**, **Posición Serial** y **Atención Selectiva**.
- Definir la **Acción Primaria (Von Restorff + Fitts)**, las secundarias y dónde quedan aisladas las destructivas.
- Señalar qué **Sesgos Cognitivos** se cuidan (valores por defecto, orden).

### 4. Contrato de Flujo, Estados y Robustez
Describir obligatoriamente qué muestra la estructura en estos 5 estados:
- **Estado Vacío / Primer Uso:** cómo guía sin manuales (*Paradoja del Usuario Activo + Affordance*).
- **Estado de Carga / Transición:** feedback inmediato <400ms (*Umbral de Doherty + Flow*).
- **Estado de Entrada / Error:** validación flexible y salida consistente (*Ley de Postel + Memoria de Trabajo*).
- **Estado Incompleto / En Progreso:** avance o pendientes visibles (*Gradiente de Meta + Zeigarnik*).
- **Estado Final / Cierre:** qué confirma al terminar (*Regla Pico-Fin*).

### 5. Checklist de Auditoría Teórica
- Enumerar brevemente qué problemas de **Carga Cognitiva** y **Sobrecarga de Elección** se evitaron con esta estructura.

## Verbo de confirmación

Si se han entendido todas las reglas y definiciones, responder únicamente:
**"Listo para especificar en SDD. Dame el primer módulo o pantalla."**
