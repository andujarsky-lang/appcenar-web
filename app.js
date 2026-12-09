const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const path = require('node:path');
const { runWithRequestContext } = require('./services/requestContext');

const config = require('./config/environment');
const { connectDatabase } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const clientRoutes = require('./routes/clientRoutes');
const commerceRoutes = require('./routes/commerceRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const { errorHandler, notFound } = require('./middlewares/errorMiddleware');
const viewLocals = require('./middlewares/viewLocals');

const app = express();

// Necesario detrás del proxy de Railway para detectar HTTPS (cookie segura).
app.set('trust proxy', config.trustProxy);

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
        sameSite: 'lax',
        // 'auto': cookie segura cuando la petición llega por HTTPS.
        secure: 'auto',
        maxAge: 1000 * 60 * 60
    }
}));

// Contexto de la petición: permite al apiService leer el JWT de la sesión.
app.use(runWithRequestContext);

// Datos de sesión y mensajes flash para las vistas.
app.use(viewLocals);

// La pantalla inicial es el login (que redirige al home si hay sesión).
app.get('/', (req, res) => res.redirect('/login'));

app.use('/', authRoutes);
app.use('/client', clientRoutes);
app.use('/commerce', commerceRoutes);
app.use('/delivery', deliveryRoutes);
app.use('/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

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
