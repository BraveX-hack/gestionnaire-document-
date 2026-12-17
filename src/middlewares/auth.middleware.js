const { db } = require('../config/db');
const { versVue } = require('../services/roles.service');

async function estConnecte(req,res,next) {
    const userId = req.session.userId;
    if (!userId) {
        return res.redirect('/auth/login');
    }
    const [users] = await db.execute(
        'SELECT role, actif FROM users WHERE id = ?',
        [userId]
    );
    if (users.length === 0 || !users[0].actif) {
        return req.session.destroy(() => {
            res.clearCookie('connect.sid');
            res.redirect('/auth/login');
        });
    }
    req.session.role = users[0].role;
    res.locals.currentUser = versVue(userId, users[0].role);
    next();
}
async function estAdmin(req,res,next) {
    const role = req.session.role;
    if (role !== "admin" && role !== "super_admin") {
        return res.status(403).render('error', {
            message: 'Accès refusé : cette action est réservée aux administrateurs.'
        });
    }
    next();
}
async function estSuperAdmin(req,res,next) {
    if (req.session.role !== "super_admin") {
        return res.status(403).render('error', {
            message: 'Accès refusé : cette page est réservée au super administrateur.'
        });
    }
    next();
}
module.exports = { estConnecte, estAdmin, estSuperAdmin };