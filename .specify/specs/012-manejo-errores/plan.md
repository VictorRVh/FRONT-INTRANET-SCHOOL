# Plan

## Objetivo

Unificar los estados de error HTTP y de aplicación sin modificar contratos del backend.

## Archivos

- Nuevo componente compartido de clasificación y presentación.
- Adaptar las páginas `403`, `404`, `ListError`, autenticación y carga diferida.
- Agregar límite global de React.
- Mantener `lib/http.ts` como origen del interceptor y clasificación Axios.

## Restricciones

- No tocar backend ni endpoints.
- No leer ni inventar nombres de campos.
- Usar grises, componentes y escala IBM existentes.
- No iniciar servidores.
