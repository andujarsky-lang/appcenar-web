# Día 3 — Estado de implementación

## 1. Confirmación de correo electrónico

**Estado:** Frontend implementado. Integración pendiente de pruebas.

- [x] Servicio para confirmar la cuenta mediante token.
- [x] Controlador para recibir el token desde la URL.
- [x] Manejo de respuestas exitosas y errores.
- [x] Ruta frontend para procesar la confirmación.
- [ ] Probar el flujo completo con el backend disponible.

**Dependencia:** El backend debe estar funcionando para verificar la integración.

## 2. Recuperación de contraseña

**Estado:** Frontend implementado. Integración pendiente del backend.

- [x] Formulario para solicitar recuperación.
- [x] Formulario para establecer una nueva contraseña.
- [x] Controladores para ambos formularios.
- [x] Servicios para solicitar recuperación y restablecer contraseña.
- [x] Validación de campos y coincidencia de contraseñas.
- [ ] Implementar o integrar los endpoints correspondientes en el backend.
- [ ] Probar el flujo completo.

**Dependencia:** Los endpoints `POST /api/auth/forgot-password` y `POST /api/auth/reset-password` todavía no están implementados en el backend inspeccionado.

## 3. Manejo de cuentas inactivas

**Estado:** Pendiente de integración y verificación.

- [ ] Integrar el inicio de sesión con el endpoint del backend.
- [ ] Comprobar el comportamiento cuando una cuenta no está activa.
- [ ] Mostrar un mensaje claro indicando que la cuenta debe confirmarse por correo electrónico.

**Dependencia:** El backend todavía no dispone del endpoint de inicio de sesión en la versión inspeccionada.

## 4. Home del cliente

**Estado:** Implementado en frontend.

- [x] Controlador para mostrar la página principal del cliente.
- [x] Protección de la ruta mediante middleware de roles.
- [x] Presentación del nombre de usuario.
- [x] Tarjeta para explorar comercios.
- [x] Tarjeta para consultar pedidos.
- [x] Tarjeta para consultar favoritos.
- [x] Actualización visual de las tarjetas con botones de navegación.

**Pendiente:**
- [ ] Conectar los botones con sus respectivas funcionalidades cuando estén implementadas.
- [ ] Probar el acceso con una sesión real de cliente.

## 5. Dependencias externas

Durante la inspección del backend se identificaron los siguientes pendientes:

- El endpoint de inicio de sesión no está implementado.
- Los endpoints de recuperación y restablecimiento de contraseña no están implementados.
- El servidor API no pudo iniciarse debido a un problema de configuración de conexión con MongoDB Atlas.

Estos puntos impiden completar las pruebas de integración, pero no bloquean el desarrollo independiente del frontend.

## 6. Resumen

El frontend correspondiente al Día 3 cuenta con las pantallas, controladores y servicios principales. La confirmación de correo y la recuperación de contraseña están preparadas para integrarse con el backend.

El Home del cliente está implementado visualmente, pero sus accesos todavía necesitan conectarse con las funcionalidades correspondientes.

**El Día 3 queda pendiente de validación integral**, especialmente en los flujos que dependen del backend.
