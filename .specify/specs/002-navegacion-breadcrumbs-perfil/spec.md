# Feature Specification: Navegación, Breadcrumbs y Perfil

**Feature Branch**: `002-navegacion-breadcrumbs-perfil`

**Created**: 2026-12-04

**Status**: Draft

**Input**: "Breadcrumbs reutilizable + lógica de perfil (ver/editar datos propios y cambiar contraseña) + lógica de navegación (ruta de perfil fuera del menú dinámico)."

## 1. Alcance, Modelo Mental y Pareto

- **Tarea única**: que el usuario siempre sepa dónde está dentro del sistema (breadcrumbs) y pueda gestionar su propia cuenta (perfil) sin depender de un administrador.
- **Modelo mental / Ley de Jakob**: la ruta de migas se lee de izquierda a derecha como una jerarquía "Inicio → sección → página"; el perfil vive en el extremo superior derecho, igual que en las aplicaciones conocidas.
- **20% principal (Pareto)**: ver el nombre de la sección actual y editar los datos de contacto/credenciales. Se relega a un segundo plano el cambio de contraseña (divulgación progresiva: bloque separado dentro del perfil).
- **Fuera de alcance**: subida de archivos, avatares, preferencias de notificación y gestión de terceros.

## 2. Maquetación Estructural (Diagrama en bloques ASCII)

```
┌──────────────────────────────────────────────────────────────┐
│ NAVBAR: producto                         [Perfil ▾]           │
├───────────────┬──────────────────────────────────────────────┤
│ SIDEBAR       │  Inicio / Sección / Página actual   (migas)   │
│ (menús)       │ ──────────────────────────────────────────── │
│               │  CONTENIDO DE LA PÁGINA                      │
│               │                                              │
└───────────────┴──────────────────────────────────────────────┘

PÁGINA PERFIL
┌──────────────────────────────────────────────┐
│ Cabecera: "Mi perfil" + identidad resumida    │
├──────────────────────────────────────────────┤
│ Bloque A: Datos personales (formulario)       │
│   nombre(s), apellidos, DNI, correo,          │
│   teléfono, celular, dirección                │
│   [ acción primaria: Guardar cambios ]        │
├──────────────────────────────────────────────┤
│ Bloque B: Seguridad                           │
│   contraseña actual, nueva, confirmar         │
│   [ acción: Actualizar contraseña ]           │
└──────────────────────────────────────────────┘
```

Aplicación de principios: **Proximidad** (datos personales juntos en un bloque; seguridad aparte), **Región Común** (cada bloque en su propio contenedor), **Similitud** (todos los campos comparten estructura), **Conectividad Uniforme** (las migas expresan la jerarquía padre-hijo), **Prägnanz** (rejilla regular de dos bloques) y **Chunking** (los campos se agrupan en dos bloques temáticos, no en una pared de campos).

## 3. Inventario de Bloques, Jerarquía y Decisiones

- **Migas de pan**: primer elemento "Inicio"; luego cada ancestro del menú actual; el último es la página actual y no es enlace. Los ancestros con ruta son enlaces; los grupos sin ruta se muestran como texto.
- **Menú de perfil**: identidad resumida (nombre, rol) + accesos "Mi perfil" y "Cerrar sesión". "Mi perfil" es la acción primaria de navegación.
- **Perfil · Bloque A**: campos en orden nombre(s) → apellidos → DNI → correo → teléfono → celular → dirección. Acción primaria: "Guardar cambios" al final del bloque (Von Restorff + Fitts).
- **Perfil · Bloque B**: contraseña actual → nueva → confirmar. Acción "Actualizar contraseña" al final.
- **Sesgos cuidados**: el correo y el DNI se precargan con el valor actual; la acción destructiva (cerrar sesión) queda aislada en el menú de perfil.

## 4. Contrato de Flujo, Estados y Robustez

- **Estado vacío / primer uso**: si un dato opcional no existe, se muestra un marcador neutro; el perfil siempre abre con los datos actuales precargados.
- **Carga / transición**: al guardar, el bloque afectado muestra un indicador inmediato y deshabilita su acción (Umbral de Doherty + Flow).
- **Entrada / error**: los errores de validación (DNI o correo duplicado, contraseña corta, contraseña actual incorrecta) se muestran junto al campo correspondiente, sin perder lo escrito (Ley de Postel + Memoria de Trabajo).
- **Incompleto / en progreso**: mientras un bloque se guarda, el otro permanece visible y operable.
- **Cierre**: al guardar con éxito, se confirma explícitamente y la identidad del navbar se actualiza; al cambiar contraseña, se confirma sin cerrar la sesión.

## 5. Checklist de Auditoría Teórica

- Se evitó **carga cognitiva** separando perfil y seguridad en dos bloques y limitando cada bloque a pocos campos.
- Se evitó **sobrecarga de elección** con una sola acción primaria por bloque y sin opciones especulativas.
- La navegación no depende de memorizar la estructura: las migas y el menú de perfil hacen visible la ubicación y el acceso en todo momento.
