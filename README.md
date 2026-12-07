# AppCenar Web

Aplicación web de **AppCenar**, una plataforma de pedidos de comida que conecta
a clientes, comercios y repartidores (delivery), administrada por un equipo de
administradores. Cada rol tiene su propia área con las pantallas que necesita:
el cliente arma y sigue sus pedidos, el comercio gestiona su catálogo y asigna
repartidores, el delivery entrega los pedidos y el administrador supervisa todo
el sistema.

Construida con **Node.js, Express, Handlebars y Bootstrap** siguiendo el patrón
MVC. Trabaja junto a la API
[`appcenar-api`](https://github.com/andujarsky-lang/appcenar-api): consume sus
endpoints y comparte la misma base de datos MongoDB.

## Contenido

- [Funcionalidades por rol](#funcionalidades-por-rol)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Variables de entorno](#variables-de-entorno)
- [Scripts](#scripts)
- [Validaciones](#validaciones)
- [Pruebas](#pruebas)
- [Despliegue](#despliegue)
- [Demo](#demo)

## Funcionalidades por rol

### Acceso (login y registro)

- El **login es la pantalla inicial**: se entra con usuario o correo y contraseña.
  Si ya hay una sesión abierta, se redirige al home del rol.
- Botones para registrarse como **cliente o delivery**, registrarse como
  **comercio** y **restablecer la contraseña**.
- Las cuentas se crean inactivas: se activan con el enlace que llega por correo.

### Cliente (`/client`)

- **Home** con los tipos de comercio (icono y nombre).
- **Listado de comercios** del tipo elegido: logo, buscador por nombre,
  cantidad de comercios y botón para marcarlos como favoritos.
- **Catálogo** del comercio organizado por categorías, con la tarjeta
  **"Mi pedido"** al lado: productos elegidos (uno de cada uno), botón para
  quitarlos, subtotal y botón **Continuar**.
- **Confirmación**: elegir la dirección de entrega y ver logo y nombre del
  comercio, subtotal, ITBIS y total. El pedido se crea en estado **Pendiente**.
- **Mis pedidos** (logo, estado, total, cantidad de productos, fecha y hora) y
  su **detalle**.
- **Mi perfil**, **Mis direcciones** (crear, editar y eliminar) y
  **Mis favoritos**.

### Comercio (`/commerce`)

- **Home** con los pedidos recibidos, del más reciente al más antiguo.
- **Detalle del pedido**, con el botón **Asignar delivery** si está pendiente
  (el sistema elige automáticamente un repartidor disponible).
- **Mi perfil**: logo, horario, teléfono y correo.
- **Mantenimiento de categorías** (con su cantidad de productos) y
  **de productos** (nombre, imagen, descripción, categoría y precio).

### Delivery (`/delivery`)

- **Home** con los pedidos asignados.
- **Detalle**: muestra la dirección de entrega mientras el pedido está en
  proceso y el botón **Completar pedido**. Al completarlo, el repartidor vuelve
  a estar disponible y la dirección deja de mostrarse.
- **Mi perfil**: nombre, apellido, teléfono y foto.

### Administrador (`/admin`)

- **Dashboard**: pedidos totales y del día; comercios, clientes y deliveries
  activos e inactivos; productos creados.
- **Listados** de clientes, deliveries y comercios, con botón para activar o
  inactivar (con confirmación).
- **Configuración**: muestra el ITBIS y permite editarlo.
- **Administradores**: listado con cédula, creación, edición y activación. El
  admin de la sesión y el admin por defecto no se pueden modificar.
- **Tipos de comercio**: listado con icono y cantidad de comercios, creación,
  edición y eliminación en cascada.

Las eliminaciones (direcciones, categorías, productos y tipos de comercio) piden
confirmación en una pantalla con **Cancelar** y **Aceptar**.

## Tecnologías

- **Node.js 20+** y **Express 5**.
- **Handlebars** (`express-handlebars`) con un layout base: `views/layouts/layout.hbs`.
- **Bootstrap 5** para el diseño.
- **MongoDB Atlas** con **Mongoose**.
- **express-session** para las sesiones; el token JWT de la API se guarda en la sesión.
- **express-validator** para validar los formularios.
- **Multer** para recibir imágenes y reenviarlas a la API.
- **dotenv** y **cross-env** para los entornos `development` y `qa`.

## Arquitectura

Patrón **MVC**. Los controladores no contienen lógica de negocio.

```text
Navegador ─> routes (rol + validación) ─> controller ─> service ─> MongoDB / API
                                              │
                                              └─> presenter ─> vista Handlebars
```

| Carpeta | Responsabilidad |
| --- | --- |
| `routes/` | Rutas de cada rol, control de acceso y validaciones. |
| `validators/` | Reglas de express-validator de cada formulario. |
| `middlewares/` | Sesión y roles, imágenes, validación, datos para las vistas y errores. |
| `controllers/` | Reciben la petición, llaman al servicio y muestran la vista o redirigen. |
| `services/` | Lógica de negocio y acceso a datos (MongoDB y API). |
| `presenters/` | Formato para las vistas: moneda, fechas, estados en español e imágenes. |
| `models/` | Modelos de Mongoose. |
| `views/` | Vistas Handlebars por rol, parciales (`navbar`, `alerts`) y layout. |
| `utils/` | Utilidades: errores, paginación, imágenes y formularios para la API. |
| `test/` | Pruebas automáticas (`node --test`). |

## Instalación y ejecución

### Requisitos

- Node.js 20 o superior.
- La API de AppCenar en ejecución (ver su README).
- Acceso a la base de datos MongoDB del proyecto.

### Pasos

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Crear los archivos de entorno a partir de las plantillas y completar los valores:

   ```text
   .env.example    -> .env       (development)
   .env.qa.example -> .env.qa    (qa)
   ```

   Los archivos `.env*` reales están ignorados por Git: nunca se suben.

3. Iniciar la API y luego la web:

   ```bash
   npm run dev        # development con recarga automática
   npm start          # development
   npm run start:qa   # qa
   ```

| Entorno | Web | API que usa | Base de datos |
| --- | --- | --- | --- |
| development | `http://localhost:3003` | `http://localhost:3000/api` | `appcenar_development` |
| qa | `http://localhost:3002` | `http://localhost:3001/api` | `appcenar_qa` |

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `NODE_ENV` | `development` o `qa` (lo fijan los scripts con cross-env). |
| `PORT` | Puerto de la web. |
| `SESSION_SECRET` | Texto aleatorio largo para firmar la cookie de sesión. |
| `API_BASE_URL` | URL de la API, terminada en `/api`. |
| `MONGODB_URI` / `MONGODB_DB_NAME` | Conexión de Atlas; la misma base que la API. |
| `TRUST_PROXY` | Opcional; en Railway se detecta automáticamente. |

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm start` | Inicia la web en development. |
| `npm run dev` | Igual, con recarga automática. |
| `npm run start:qa` | Inicia la web en qa. |
| `npm test` | Ejecuta las pruebas automáticas. |

## Validaciones

- Todos los formularios se validan en el servidor con express-validator; si hay
  errores, el formulario se vuelve a mostrar con los mensajes en español y con
  los datos ya escritos.
- Las imágenes aceptan JPG, PNG o WebP de hasta 2 MB. Son obligatorias al crear
  (productos, tipos de comercio, registro) y opcionales al editar y en los
  perfiles.
- Las rutas de cada rol están protegidas: sin sesión se redirige al login, y con
  otro rol se muestra "Acceso denegado". Si el administrador inactiva una cuenta,
  su sesión se cierra.

## Pruebas

```bash
npm test
```

Cubren el procesamiento seguro de filtros y paginación, y la redirección al
home de cada rol.

## Despliegue

La web se publica en Railway junto a la API, con la base de datos en MongoDB
Atlas. Railway asigna el puerto y la web detecta su proxy para usar cookies de
sesión seguras (HTTPS). Variables de la web en Railway:

```env
API_BASE_URL=https://<dominio-de-la-api>/api
SESSION_SECRET=<texto aleatorio de 32 caracteres o más>
MONGODB_URI=<cadena de conexión de Atlas>
MONGODB_DB_NAME=<la misma base que la API>
```

## Demo

La guía de la demo (cuentas, preparación de datos y recorrido por roles) está en
[`docs/demo.md`](docs/demo.md). Antes de presentar, en el repositorio de la API:

```bash
npm run demo:prepare
```
