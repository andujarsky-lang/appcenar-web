const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();

// Configuración del motor de plantillas Handlebars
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
    secret: process.env.SESSION_SECRET || 'appcenar-secret-temporal',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}));

// Compartir información de la sesión con las vistas
app.use((req, res, next) => {

    const role = req.session.user?.role;

    res.locals.isClient = role === 'Client';
    res.locals.isCommerce = role === 'Commerce';
    res.locals.isDelivery = role === 'Delivery';
    res.locals.isAdmin = role === 'Admin';

    next();
});

// Ruta inicial
app.get('/', (req, res) => {
    res.render('home', {
        title: 'AppCenar',
        message: 'Bienvenido a AppCenar'
    });
});


// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`AppCenar funcionando en http://localhost:${PORT}`);
});