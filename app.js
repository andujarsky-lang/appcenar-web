const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const { runWithRequestContext } = require('./services/requestContext');
const path = require('path');

const config = require('./config/environment');
const { connectDatabase } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const clientRoutes = require('./routes/clientRoutes');
const commerceRoutes = require('./routes/commerceRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');

const app = express();

// Configuración de Handlebars
app.engine('hbs', engine({
    extname: '.hbs',
    defaultLayout: 'layout',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials')
}));

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

app.use(
    '/vendor/bootstrap',
    express.static(
        path.join(__dirname, 'node_modules/bootstrap/dist')
    )
);

// Procesamiento de formularios
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Configuración de sesiones
app.use(session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}));

// Contexto de la petición para acceder al JWT
app.use((req, res, next) => {
    runWithRequestContext(req, res, next);
});

// Compartir información de sesión con las vistas.
app.use((req, res, next) => {
    const role = req.session.user?.role;

    res.locals.isClient = role === 'Client';
    res.locals.isCommerce = role === 'Commerce';
    res.locals.isDelivery = role === 'Delivery';
    res.locals.isAdmin = role === 'Admin';
    res.locals.isAuthenticated = Boolean(req.session.user);

    res.locals.success = req.session.flashSuccess || null;
    res.locals.error = req.session.flashError || null;

    const cartItems = req.session.cart?.items || [];

res.locals.cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
);

    delete req.session.flashSuccess;
    delete req.session.flashError;

    next();
});

// Página principal
app.get('/', (req, res) => {
    res.render('home', {
        title: 'AppCenar',
        message: 'Bienvenido a AppCenar'
    });
});

// Rutas de autenticación
app.use('/', authRoutes);

// Rutas del cliente
app.use('/client', clientRoutes);

// Rutas del comercio
app.use('/commerce', commerceRoutes);

// Rutas del delivery
app.use('/delivery', deliveryRoutes);

// Rutas administrativas
app.use('/admin', adminRoutes);

// Iniciar servidor
const PORT = config.port;

connectDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(
                `AppCenar funcionando en http://localhost:${PORT}`
            );
        });
    })
    .catch((error) => {
        console.error(
            'Error al conectar con MongoDB:',
            error.message
        );

        process.exit(1);
    });
