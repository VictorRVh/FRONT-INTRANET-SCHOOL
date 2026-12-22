# Plan: cambio de rol para pruebas

- Frontend: selector temporal de roles, solo en desarrollo.
- Backend: controlador temporal y rutas autenticadas; exige entorno `local`,
  conexión directa de loopback y una cuenta de demostración o superadministrador.
- Solo utiliza las cuentas de demostración fijadas en el controlador. Los roles
  sin cuenta activa se muestran deshabilitados.
- `EliminarCuentasPruebaEbrSeeder` crea las cuentas EBR ficticias faltantes y
  un estudiante con apoderado ficticio, sin actualizar cuentas existentes.
- La migración `2026_12_21_235000_add_usuario_id_to_estudiantes_table` vincula
  la cuenta estudiante de forma única. No crea matrícula ni asigna un aula.
- Las contraseñas temporales se entregaron en un archivo privado de sesión,
  fuera del repositorio. La cuenta docente preexistente fue actualizada con
  autorización expresa; el seeder no cambia contraseñas al volver a ejecutarse.
- Los portales de estudiante y apoderado aún no muestran estos datos: sus
  interfaces específicas están pendientes.
- El selector usa la sesión actual para cambiar directamente entre cuentas de
  demostración, incluida la de superadministrador. No se almacenan contraseñas.
- Al cambiar, se limpia la caché y se recarga la aplicación. Los cambios de
  token compartido recargan las demás pestañas abiertas.
- Las operaciones de prueba pueden modificar datos reales. Las sesiones de
  demostración son reales y siguen existiendo hasta su vencimiento o revocación:
  no compartir bases de datos de desarrollo con producción.

## Retirada al finalizar el proyecto

1. Eliminar `src/components/layout/EliminarCambioCuentaPruebas.tsx` en frontend.
2. En `src/components/layout/Navbar.tsx`, retirar su importación y su renderizado.
3. En backend, retirar las dos rutas `/dev/cambio-rol/*` de `routes/api.php`.
4. Eliminar `app/Http/Controllers/EliminarCambioRolPruebasController.php`,
   `database/seeders/EliminarCuentasPruebaEbrSeeder.php` y las pruebas
   `EliminarCambioRolPruebasTest.php` y `EliminarCuentasPruebaEbrSeederTest.php`
   del backend.
5. Revisar las cuentas ficticias creadas, revocar sus sesiones y retirarlas
   solo si corresponde. No borrar la cuenta docente preexistente por suposición.
   Eliminar el código no borra cuentas, sesiones ni datos creados en pruebas.
6. La migración de `estudiantes.usuario_id` es un cambio persistente de
   estructura, no se elimina al borrar archivos. Su reversión requiere evaluar
   los vínculos existentes y autorización específica.
