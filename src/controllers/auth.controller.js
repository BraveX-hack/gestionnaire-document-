const bcrypt = require('bcryptjs');
const { db } = require('../config/db');

async function loginForm(req, res) {
    return res.render('auth/login');
}

async function registerForm(req, res) {
    return res.render('auth/register');
}

async function register(req, res) {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = req.body.password;
    const [users] = await db.execute(
        'SELECT id FROM users WHERE email = ?',
        [email]
    );
    if (users.length > 0) {
        return res.status(400).render('auth/register', {
            erreurs: ['Cette adresse email existe déjà']
        });
    }
    const hash = await bcrypt.hash(password, 10);
    await db.execute(
        'INSERT INTO users (email, password) VALUES (?, ?)',
        [email, hash]
    );
    return res.redirect('/auth/login');
}

async function login(req, res) {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = req.body.password;
    const [users] = await db.execute(
        'SELECT id, password, role, actif FROM users WHERE email = ?',
        [email]
    );
    if (users.length === 0) {
        return res.status(401).render('auth/login', {
            message: 'Aucun compte trouvé'
        });
    }
    const user = users[0];
    const isMatch = await bcrypt.compare(
        password,
        user.password
    );
    if (!isMatch) {
        return res.status(401).render('auth/login', {
            message: 'Mot de passe incorrect'
        });
    }
    if (!user.actif) {
        return res.status(403).render('auth/login', {
            message: 'Ce compte est désactivé'
        });
    }
      req.session.userId = user.id;
      req.session.role = user.role;

    return res.redirect('/documents');
}
async function logout(req,res){
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send('Erreur lors de la déconnexion');
        }
        res.clearCookie('connect.sid');
        return res.redirect('/auth/login');
    });
}
module.exports = {loginForm,registerForm,register,login,logout};