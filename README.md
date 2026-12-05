# AppCenar Web

Aplicación web de AppCenar construida con Express, Handlebars y Bootstrap.
Consume la API REST de AppCenar y comparte su base de datos MongoDB para las
pantallas de catálogo y pedidos.

## Requisitos

- Node.js 20 o superior.
- La API de AppCenar en ejecución (por defecto en `http://localhost:3000/api`).
- Acceso a la base de datos MongoDB del proyecto.

## Instalación

```bash
npm install
```

Copia la plantilla de variables de entorno y completa los valores reales:

```text
.env.example -> .env
```

Los archivos `.env` y `.env.*` están ignorados por Git. Nunca se deben subir
credenciales, cadenas de conexión ni secretos.

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto de la aplicación web (por defecto `3001`). |
| `SESSION_SECRET` | Secreto de las sesiones; debe ser largo y aleatorio. |
| `API_BASE_URL` | URL base de la API (por defecto `http://localhost:3000/api`). |
| `MONGODB_URI` | Cadena de conexión de MongoDB. |
| `MONGODB_DB_NAME` | Nombre de la base de datos. |

## Ejecución

```bash
# Desarrollo con recarga automática
npm run dev

# Ejecución normal
npm start

# Pruebas
npm test
```

La aplicación queda disponible en `http://localhost:3001`.

## Roles y rutas principales

- **Cliente** (`/client`): inicio, comercios, productos, favoritos, carrito,
  direcciones, pedidos y perfil.
- **Comercio** (`/commerce`): pedidos, categorías, productos y perfil.
- **Repartidor** (`/delivery`): entregas asignadas, detalle y perfil.
- **Administrador** (`/admin`): dashboard, clientes, repartidores, comercios,
  administradores, configuración de ITBIS y tipos de comercio.

El inicio de sesión redirige a cada rol a su pantalla principal.

## Entorno QA

La API de QA usa el puerto `3001`, por lo que la web de QA debe usar otro
puerto (por ejemplo `3002`) y apuntar a `http://localhost:3001/api`. Hay una
plantilla en `.env.qa.example`.

```bash
# API (repositorio AppCenar)
npm run start:qa

# Web
npm run start:qa
```

## Demo

La guía completa de la demo (cuentas, preparación de datos y recorrido por
roles) está en [`docs/demo.md`](docs/demo.md).

Antes de presentar, en el repositorio de la API:

```bash
npm run demo:prepare
```

Esto verifica los datos demo y libera al repartidor demo de pedidos en
progreso abandonados en pruebas anteriores.

## Notas

- Los formularios con imágenes aceptan JPG, PNG y WebP de hasta 2 MB.
- Los iconos y logos se muestran desde la API; las URLs absolutas se respetan
  tal cual y las rutas relativas se resuelven contra el origen del API.
- Las pruebas de la web cubren el parseo seguro de filtros, la paginación y la
  redirección por rol.
