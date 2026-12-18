require("dotenv").config();
const express = require('express');
const app=express();
const path= require('path');
const session = require('express-session');
const methodOverride = require('method-override');
const port =process.env.PORT || 3000
const { verifierconnexion } = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const documentsRoutes = require('./routes/documents.routes');
const adminRoutes = require('./routes/admin.routes');
const { versVue } = require('./services/roles.service');
const error=require('./middlewares/error.middleware');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(
    express.urlencoded({
        extended: true,
        inflate: true,
        limit: "1mb",
        parameterLimit: 5000,
        type: "application/x-www-form-urlencoded",
    })
);
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' }
}));
app.use(methodOverride('_method'));
app.use((req, res, next) => {
    res.locals.currentUser = req.session.userId ? versVue(req.session.userId, req.session.role) : null;
    next();
});

app.get('/ping', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Serveur actif' });
});

app.get('/', (req, res) => res.redirect('/documents'));
app.use('/auth', authRoutes);
app.use('/documents', documentsRoutes);
app.use('/admin', adminRoutes);
app.use(error.notFound);
app.use(error.error_log);
verifierconnexion();
app.listen(port, () => {
    console.log(`Le server demarrer, ouvre http://localhost:${port}/`);
});