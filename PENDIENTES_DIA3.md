# AppCenar — Pendientes para completar el Día 3

Rama: `feature/lorelyn-day3-client-home`

**Estado:** Avance frontend implementado y publicado. Integración y pruebas pendientes por dependencias del backend.

## 1. Confirmación de correo electrónico

**Trabajo realizado en el frontend:**

- Servicio para enviar el token de activación a `/auth/confirm-email`.
- Controlador para recibir el token desde los parámetros de la URL.
- Ruta frontend `/confirm-email`.
- Manejo de respuestas exitosas y errores de activación.

**Pendiente:**

- Probar la activación con un token real enviado por correo.
- Verificar el comportamiento con tokens inválidos o vencidos.
- Confirmar que una cuenta activada pueda iniciar sesión.
- Verificar que una cuenta no activada no pueda iniciar sesión.

**Dependencia:** API y flujo de correo.

## 2. Recuperación de contraseña

**Trabajo realizado en el frontend:**

- Vista para solicitar la recuperación de contraseña.
- Controlador para procesar el nombre de usuario o correo electrónico.
- Servicio frontend preparado para enviar solicitudes de recuperación.
- Manejo de mensajes de confirmación y errores.

**Pendiente:**

- Implementar el endpoint `POST /api/auth/forgot-password` en la API.
- Confirmar el formato de la solicitud y la respuesta.
- Implementar el envío del correo de recuperación.
- Probar que el usuario reciba el enlace correspondiente.

**Dependencia:** API y servicio de correo.

## 3. Restablecimiento de contraseña

**Trabajo realizado en el frontend:**

- Vista para establecer una nueva contraseña.
- Recepción del token desde los parámetros de la URL.
- Validación de campos obligatorios.
- Validación de longitud mínima de ocho caracteres.
- Validación de coincidencia entre contraseña y confirmación.
- Servicio frontend preparado para enviar el token y la nueva contraseña.

**Pendiente:**

- Implementar el endpoint `POST /api/auth/reset-password` en la API.
- Confirmar el formato de la solicitud y la respuesta.
- Validar tokens de recuperación vencidos o inválidos.
- Probar el cambio real de contraseña.
- Verificar que el usuario pueda iniciar sesión con su nueva contraseña.

**Dependencia:** API.

## 4. Mensaje para cuentas inactivas

**Trabajo realizado:**

- Preparación del flujo frontend para manejar respuestas de error de autenticación.

**Pendiente:**

- Confirmar el comportamiento de la API cuando una cuenta todavía no está activada.
- Integrar el mensaje correspondiente en el formulario de inicio de sesión.
- Verificar que el usuario reciba una indicación clara para activar su cuenta.

**Dependencia:** API y endpoint de inicio de sesión.

## 5. Home del cliente

**Trabajo realizado en el frontend:**

- Creación de la vista `views/client/home.hbs`.
- Creación del controlador `clientController.js`.
- Creación de las rutas `clientRoutes.js`.
- Incorporación de la ruta `/client/home`.
- Protección de acceso mediante el middleware `requireRole('Client')`.
- Presentación inicial de secciones para explorar comercios, consultar pedidos y acceder a favoritos.

**Pendiente:**

- Integrar el Home con una sesión de usuario autenticado.
- Confirmar el formato del rol recibido durante el inicio de sesión.
- Probar el acceso permitido para usuarios con rol Client.
- Verificar el rechazo de acceso para usuarios con otros roles.
- Conectar las secciones con sus respectivas funcionalidades cuando estén disponibles.

**Dependencia:** Integración de autenticación y API.

## 6. Codificación de caracteres

**Trabajo realizado:**

- Creación de las vistas correspondientes al Día 3.

**Pendiente:**

- Corregir los caracteres dañados encontrados en algunas vistas, como `Â¡` y `Ã¡`.
- Verificar que los archivos estén guardados en UTF-8.
- Comprobar que los textos se visualicen correctamente en el navegador.

**Dependencia:** Frontend.

## 7. Disponibilidad de la API

Durante las pruebas de conexión del backend se encontró un error de resolución DNS relacionado con la URI de MongoDB Atlas:

`querySrv EBADNAME`

Esto impidió levantar correctamente la API.

**Pendiente:**

- Corregir la configuración de conexión a MongoDB en el entorno del backend.
- Verificar que la API pueda iniciar correctamente.
- Ejecutar las pruebas de integración del Día 3.

**Dependencia:** Configuración del backend y conexión a MongoDB. No requiere modificaciones en el frontend.

## Criterio para cerrar el Día 3

El Día 3 se considerará terminado cuando se hayan verificado satisfactoriamente:

1. Confirmación de correo electrónico mediante un token real.
2. Manejo de cuentas inactivas.
3. Solicitud de recuperación de contraseña.
4. Restablecimiento de contraseña mediante un token válido.
5. Validaciones y manejo de errores.
6. Acceso al Home del cliente mediante autenticación.
7. Restricción de acceso según el rol.
8. Visualización correcta de las vistas.

**Nota:** Las funcionalidades preparadas en el frontend no se consideran completamente integradas hasta probarlas contra la API real. Los endpoints de recuperación de contraseña todavía requieren implementación en el backend.
