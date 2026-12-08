# Arquitectura rectora — Intranet Colegio Cramer

> **Estado:** documentación de arquitectura y backlog. No es implementación.
> **Ámbito:** EBR primaria y secundaria.
> **Verificación del sistema actual:** 2026-12-07, mediante lectura estática de frontend y backend.
> **Regla principal:** no agregar más pantallas CRUD como solución a procesos escolares.

## 1. Propósito

Esta carpeta es la fuente de verdad funcional y de arquitectura para convertir la base actual en una intranet escolar usable, segura y conectada.

Está escrita para que una IA con contexto limitado pueda ejecutar una tarea concreta sin inventar reglas, contratos ni diseño. Cada trabajo debe partir de un identificador del backlog y terminar con criterios de aceptación verificables.

## 2. Diagnóstico en una frase

La base tiene entidades y mantenimiento CRUD, pero todavía no conecta los procesos de matrícula, horarios, asistencia, evaluación, aula virtual, tesorería y familias; el usuario actúa como integrador manual de tablas.

## 3. Orden obligatorio de lectura

1. `00-diagnostico.md`: qué existe, qué está roto y qué riesgos hay.
2. `01-principios.md`: reglas no negociables de arquitectura, UX, datos y seguridad.
3. `02-arquitectura-objetivo.md`: dominios, relaciones, contexto y modelo temporal.
4. `03-navegacion-y-portales.md`: navegación por rol, portales y conexiones entre fichas.
5. `04-flujos-funcionales.md`: procesos escolares completos y sus reglas.
6. `05-ux-y-controles.md`: qué control usar, qué no pedir al usuario y cómo reducir carga cognitiva.
7. `06-modelo-datos-y-reglas.md`: invariantes, estados, transacciones y auditoría.
8. `07-seguridad-y-cumplimiento.md`: autorización por capacidad y alcance, privacidad y pruebas.
9. `plan.md`: fases, dependencias y puertas de salida.
10. `tasks.md` y `backlog/`: trabajo pendiente descompuesto.

## 4. Marcadores

- **[IMPORTANTE]**: decisión que no debe omitirse ni reinterpretarse.
- **[P0]**: riesgo de seguridad, integridad o imposibilidad de operar. Bloquea producción.
- **[P1]**: núcleo funcional de la intranet. Bloquea el flujo escolar correspondiente.
- **[P2]**: eficiencia, automatización, reportes y mejoras necesarias después del núcleo.
- **[P3]**: optimización o función diferida. No desplaza P0/P1/P2.
- **[DECISIÓN]**: requiere confirmación del usuario antes de implementar una alternativa.
- **[DEPENDENCIA]**: identifica qué tarea debe completarse antes.
- **[NO PROGRAMAR]**: documento de análisis o decisión; no implica cambios de código por sí mismo.

## 5. Reglas para cualquier IA ejecutora

1. Leer `AGENTS.md`, `.specify/memory/constitution.md` y el documento del dominio antes de actuar.
2. Trabajar una tarea por ID; no mezclar módulos ni reescribir arquitectura por iniciativa propia.
3. No inventar endpoints, campos, relaciones, respuestas ni permisos. Verificar el backend real.
4. Si una regla marcada **[DECISIÓN]** no está resuelta, detenerse y preguntar.
5. No tocar el backend sin autorización explícita del usuario.
6. No convertir un flujo compuesto en otro CRUD genérico.
7. No pedir IDs al usuario ni usar texto libre para estados, tipos o relaciones.
8. Aplicar permiso de acción y alcance de datos en backend; ocultar controles en frontend no es seguridad.
9. Especificar primero estructura, flujo y estados; programar solo cuando la tarea lo autorice.
10. Actualizar `tasks.md` y el backlog con evidencia de verificación, no con intenciones.

## 6. Definición mínima de terminado

Una tarea solo puede marcarse como completada cuando:

- Su objetivo y criterios de aceptación están satisfechos.
- Las reglas se cumplen también al saltarse la interfaz y llamar directamente a la API.
- Los estados vacío, carga, error, incompleto y éxito están considerados cuando aplican.
- No hay acceso cruzado entre docentes, estudiantes o dependientes no autorizados.
- La navegación conserva contexto y no exige memorizar IDs.
- Se ejecutan las verificaciones exigidas por el proyecto y se registra el resultado.
- La documentación afectada queda actualizada.

## 7. Advertencia de arranque

**[IMPORTANTE] [P0]** Antes de habilitar portales o ampliar permisos de los CRUD existentes deben resolverse: escalada de privilegios, alcance por registro, relación apoderado–estudiante y separación entre notificaciones propias y administración global. Dar acceso global a esas pantallas para “avanzar rápido” es una regresión de seguridad.
