# 012 - Manejo uniforme de errores

## 1. Alcance, Modelo Mental y Pareto

- Resuelve una sola tarea: informar al usuario qué impidió continuar y ofrecer la recuperación segura disponible.
- Usa convenciones conocidas: código breve, explicación directa y una acción principal; conserva navegación al inicio o reintento.
- Cubre el 20% operativo frecuente: sesión, permisos, recurso inexistente, red, validación y estado del servidor.
- Relega detalles técnicos, trazas y códigos internos; no crea pantallas específicas por cada estado.

## 2. Maquetación Estructural

```text
+----------------------------------------------------------------+
| Estado principal                                               |
|                                                                |
| [Código]                                                       |
| Título breve                                                   |
| Explicación operativa                                           |
|                                                                |
| [Acción principal]  [Acción secundaria si corresponde]         |
+----------------------------------------------------------------+
```

- Proximidad: código, título y explicación forman una sola unidad.
- Región común: el estado ocupa un área centrada solo en páginas completas.
- Similitud: todos los estados usan el mismo componente y jerarquía.
- Conectividad uniforme: reintentar vuelve a cargar la operación que falló.
- Prägnanz: una prioridad visual y una decisión clara.
- Chunking: no mezcla diagnóstico técnico con instrucciones.

## 3. Inventario de Bloques, Jerarquía y Decisiones

- Estado principal: código opcional, título y descripción.
- Acción primaria: volver al inicio, iniciar sesión, reintentar o recargar.
- Acción secundaria: volver atrás solo cuando la navegación anterior exista.
- Códigos HTTP: 400, 401/419, 403, 404, 405, 408/504, 409, 422, 429, 500/502/503.
- Estados de aplicación: ruta inexistente, sesión vencida, límites de carga, red, mantenimiento y errores de render.
- Sesgos cognitivos: no implica responsabilidad del usuario; expresa el problema y el siguiente paso.

## 4. Contrato de Flujo, Estados y Robustez

- Estado vacío / primer uso: no aplica; el estado vacío institucional sigue usando `EmptyState`.
- Estado de carga / transición: conserva el loader existente; no reemplaza carga por error mientras existe una petición activa.
- Estado de entrada / error: el backend 422 conserva validación por campo; 409 conserva conflicto; 429 conserva espera cuando exista `Retry-After`.
- Estado incompleto / en progreso: una petición fallida mantiene contexto y permite reintentar sin perder la navegación.
- Estado final / cierre: 401 limpia sesión y sale; 403 explica acceso; 404 distingue recurso y página.

## 5. Checklist de Auditoría Teórica

- Una sola decisión principal evita sobrecarga.
- No añade opciones equivalentes ni un catálogo visible de errores.
- Oculta trazas técnicas y mantiene memoria de trabajo en un solo bloque.
- Reutiliza convenciones, copy y componentes existentes.
