# Cambio de rol para pruebas

## 1. Alcance, Modelo Mental y Pareto

Una cuenta de demostración cambia de rol al instante durante el desarrollo local,
sin volver a introducir credenciales. Cada rol utiliza una cuenta de
demostración real y sus permisos efectivos; no se modifican roles de usuarios.

## 2. Maquetación Estructural

```text
Cabecera: navegación | Cambiar rol activo | perfil
                              ↓
                     Roles disponibles
```

Los roles se agrupan en un solo selector; los que no tienen cuenta de
demostración activa se indican como no disponibles.

## 3. Inventario de Bloques, Jerarquía y Decisiones

- Selector en la cabecera, exclusivo del modo de desarrollo.
- Cambiar la selección inicia la sesión de demostración correspondiente.
- Seleccionar superadministrador inicia la cuenta de demostración de ese rol.

## 4. Contrato de Flujo, Estados y Robustez

- **Inicial:** se muestra el rol actual y se cargan los roles reales.
- **Carga:** se desactiva el selector mientras se solicita el cambio.
- **Error:** se muestra el fallo y se conserva la sesión anterior.
- **No disponible:** un rol sin cuenta de demostración activa no se puede elegir.
- **Final:** se recarga la aplicación con los permisos de la cuenta elegida.

## 5. Checklist de Auditoría Teórica

- Una sola selección realiza el cambio; no solicita credenciales repetidamente.
- No suplanta cuentas arbitrarias ni habilita roles sin cuenta de demostración.
