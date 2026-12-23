# Ranking institucional

## 1. Alcance, Modelo Mental y Pareto

Dirección y Secretaría consultan un ranking institucional, no oficial, desde Aula.
El contexto es el año y el periodo o el año completo. La comparación es por
aula o por grado. No modifica calificaciones ni determina promoción.

## 2. Maquetación Estructural (Diagrama en bloques ASCII)

```text
Aula → Ranking
  Año · Periodo o año · Grado · Aula o grado
  Criterio y advertencia de resultados parciales
  Puesto · Estudiante · Aula · Promedio · Estado
```

Los filtros forman un grupo; la lista y sus estados forman otro.

## 3. Inventario de Bloques, Jerarquía y Decisiones

- Selección de año, periodo, grado y alcance.
- Consulta de puestos con el promedio numérico institucional existente.
- Empates comparten puesto; se omiten puestos según el número de empatados.
- Los promedios parciales participan y se identifican. No se convierte AD/A/B/C.
- El aula corresponde a la asignación al finalizar el periodo consultado.
- La consulta es la acción principal; no hay acciones destructivas.

## 4. Contrato de Flujo, Estados y Robustez

- Vacío: solicitar filtros o indicar que no existen resultados.
- Carga: indicar que se está consultando.
- Error: mostrar el error y permitir reintentar.
- Incompleto: identificar resultados parciales y registros sin promedio.
- Final: mostrar el ranking institucional, sin presentarlo como orden oficial.
- Acceso y alcance se validan en backend; no basta con ocultar navegación.

## 5. Checklist de Auditoría Teórica

- Filtros agrupados y una única tabla evitan decisiones y lectura redundantes.
- El estado parcial impide confundir datos incompletos con resultados definitivos.
