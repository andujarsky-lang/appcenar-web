# Guía de demo — AppCenar

Esta guía describe cómo preparar y presentar la demo completa de AppCenar con
los cuatro roles: cliente, comercio, repartidor y administrador.

## 1. Entorno recomendado

La demo se presenta en **development**, porque es el único entorno que tiene
datos demo (usuarios, comercio, productos, favoritos y pedidos de ejemplo).

QA usa `appcenar_qa` y solo contiene datos del sistema (roles, administrador
por defecto e ITBIS). No tiene usuarios demo.

## 2. Preparación

### API (`AppCenar`)

1. Verifica que `.env.development` exista y tenga valores reales.
2. Prepara los datos demo:

   ```bash
   npm run seed:dev
   npm run demo:prepare
   ```

   `demo:prepare` verifica los datos demo, sincroniza la disponibilidad de los
   repartidores y libera al repartidor demo de pedidos en progreso que hayan
   quedado abandonados en pruebas anteriores.

3. Inicia la API:

   ```bash
   npm run dev
   ```

   La API queda en `http://localhost:3000` y Swagger en
   `http://localhost:3000/api-docs`.

### Web (`appcenar-web`)

1. Copia `.env.example` a `.env` y completa los valores. Para la demo local:

   ```text
   PORT=3003
   API_BASE_URL=http://localhost:3000/api
   MONGODB_DB_NAME=appcenar_development
   ```

2. Inicia la web:

   ```bash
   npm start
   ```

   La web queda en `http://localhost:3003`.

## 3. Cuentas demo

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Cliente | `demo.client` | `DEMO_USER_PASSWORD` |
| Comercio | `demo.commerce` | `DEMO_USER_PASSWORD` |
| Repartidor | `demo.delivery` | `DEMO_USER_PASSWORD` |
| Administrador | `admin` | `DEFAULT_ADMIN_PASSWORD` |

Las contraseñas están en `.env.development` y nunca deben copiarse a la
documentación ni a Git.

Datos demo principales:

- Tipo de comercio: **Restaurant**.
- Comercio del usuario demo: **Sabor Criollo**.
- Productos: Chicken Mofongo, Passion Fruit Juice y Caramel Flan.
- El cliente demo tiene una dirección **Home** y el comercio como favorito.

> Importante: usa **Sabor Criollo** durante la demo. Otros comercios que
> aparezcan en la base de desarrollo pueden pertenecer a pruebas de otros
> compañeros y no están asociados a `demo.commerce`.

## 4. Recorrido de la demo

### 4.1 Cliente

1. Inicia sesión con `demo.client`.
2. En el inicio, entra a **Restaurant** y abre **Sabor Criollo**.
3. Agrega productos: aparecen en la tarjeta **Mi pedido** junto al catálogo
   (una unidad de cada producto, con su subtotal).
4. Pulsa **Continuar**, selecciona la dirección **Home** (se habilita
   **Pedir**) y confirma: el pedido queda Pendiente y vuelves al inicio.
5. Muestra el historial en **Mis pedidos** y el detalle del pedido.
6. Vuelve al comercio y muestra el corazón de favoritos:
   - quitar de favoritos,
   - volver a agregar,
   - buscar en **Mis favoritos**.

### 4.2 Comercio

1. Cierra sesión e inicia con `demo.commerce`.
2. En **Pedidos del comercio**, abre el pedido recién creado.
3. Pulsa **Asignar repartidor**. El pedido pasa a **En proceso**.

### 4.3 Repartidor

1. Cierra sesión e inicia con `demo.delivery`.
2. En **Mis entregas**, abre el pedido asignado.
3. Revisa la dirección y pulsa **Completar entrega**.

### 4.4 Cliente (cierre)

1. Vuelve a iniciar sesión con `demo.client`.
2. Abre **Mis pedidos** y muestra el pedido en estado **Completed**.

### 4.5 Administrador (opcional)

1. Inicia sesión con `admin`.
2. Muestra el dashboard, la configuración de ITBIS, los tipos de comercio y
   la gestión de usuarios.

## 5. Lista de verificación previa

- [ ] `npm run demo:prepare` termina con `Demo readiness: READY`.
- [ ] API en `http://localhost:3000/api/health`.
- [ ] Web en `http://localhost:3003/login`.
- [ ] Las cuatro cuentas inician sesión.
- [ ] `demo.delivery` aparece como `available` en la salida de
      `demo:prepare`.
- [ ] El comercio demo es **Sabor Criollo**.
- [ ] El cliente demo tiene dirección y favorito.

## 6. Problemas frecuentes

### «No active delivery is currently available»

El repartidor demo tiene un pedido en progreso de una prueba anterior. Ejecuta:

```bash
npm run demo:prepare
```

### «Too many authentication attempts»

La API limita los inicios de sesión a 20 intentos cada 15 minutos por IP. Si
se hicieron muchas pruebas seguidas, espera 15 minutos o reinicia la API para
limpiar el contador en memoria.

### El pedido no aparece en el comercio

Confirma que el pedido se creó en **Sabor Criollo** y que iniciaste sesión con
`demo.commerce`. Los pedidos de otros comercios no son visibles para ese
usuario.

### Las imágenes no cargan

Los datos demo usan `placehold.co`. Si no hay internet, las imágenes de
marcador no se muestran, pero el resto de la demo funciona.
