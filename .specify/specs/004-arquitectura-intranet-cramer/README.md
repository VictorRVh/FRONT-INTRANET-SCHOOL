# Arquitectura rectora — Intranet Colegio Cramer

> **Estado:** documentación de arquitectura y backlog. No es implementación.
> **Ámbito:** EBR primaria y secundaria.
> **Verificación del sistema actual:** 2026-12-07, mediante lectura estática de frontend y backend.
> **Regla principal:** no agregar más pantallas CRUD como solución a procesos escolares.

## 1. Propósito

`EMAE.md` centraliza la arquitectura funcional, los procesos EBR peruanos, los datos objetivo, la seguridad y el inventario actual de Cramer. Evita mantener decisiones duplicadas en documentos paralelos.

Cada trabajo debe partir de una regla del EMAE y de una tarea concreta, y terminar con criterios de aceptación verificables.

## 2. Diagnóstico en una frase

La base tiene entidades y mantenimiento CRUD, pero todavía no conecta de forma segura los procesos de matrícula, horarios, asistencia, evaluación por competencias, tesorería y familias.

## 3. Orden obligatorio de lectura

1. `EMAE.md`: única fuente rectora funcional y de arquitectura objetivo.
2. La spec del proceso que se vaya a trabajar, si existe.
3. `tasks.md` y el backlog únicamente para ejecución y evidencias.

Los documentos `00`–`07`, `plan.md` y `backlog/` son anexos históricos/ejecutivos. No son lectura obligatoria ni fuentes paralelas; si difieren del EMAE, se revisa y actualiza el EMAE antes de implementar.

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
