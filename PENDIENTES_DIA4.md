\# AppCenar — Día 4: Catálogo del cliente y favoritos



\## 1. Objetivo



Implementar el catálogo del cliente para consultar comercios por tipo, explorar sus productos y gestionar comercios favoritos.



\## 2. Funcionalidades implementadas



\### Home del cliente

\- Consulta de tipos de comercio activos.

\- Ordenamiento alfabético.

\- Navegación hacia los comercios de cada tipo.



\### Catálogo de comercios

\- Listado de comercios por tipo.

\- Búsqueda por nombre.

\- Conteo de resultados.

\- Validación de comercios con propietarios activos.



\### Catálogo de productos

\- Consulta de categorías activas.

\- Consulta de productos activos.

\- Agrupación de productos por categoría.

\- Visualización de nombre, descripción, imagen y precio.



\### Favoritos

\- Agregar comercios a favoritos.

\- Eliminar comercios de favoritos.

\- Consultar favoritos del cliente.

\- Evitar registros duplicados.

\- Identificar visualmente los comercios favoritos.



\## 3. Archivos trabajados



\### Controladores

\- controllers/clientController.js

\- controllers/clientCatalogController.js

\- controllers/clientProductController.js

\- controllers/clientFavoriteController.js



\### Rutas

\- routes/clientRoutes.js



\### Vistas

\- views/client/home.hbs

\- views/client/commerces.hbs

\- views/client/products.hbs

\- views/client/favorites.hbs



\## 4. Verificaciones realizadas



\- Sintaxis de los controladores y rutas.

\- Verificación de formato mediante git diff --check.

\- Conexión con MongoDB.

\- Existencia de tres categorías y tres productos activos.

\- Verificación de relaciones entre comercios, categorías y productos.

\- Inicio correcto del servidor frontend.



\## 5. Pendientes



\- Pruebas funcionales completas con una sesión real de cliente.

\- Integración del inicio de sesión.

\- Validación de formularios y renderizado en navegador.

\- Implementación del carrito de compras.

\- Pruebas completas de agregar, consultar y eliminar favoritos.



\## 6. Observaciones



El frontend utiliza Mongoose para consultar directamente MongoDB.



La integración de autenticación sigue pendiente. Por tanto, las funcionalidades protegidas por el rol Client todavía requieren pruebas con una sesión válida.



