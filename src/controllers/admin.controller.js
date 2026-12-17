const { db } = require('../config/db');
const { dateFR } = require('../services/statut.service');

async function journaliser(req, action, detail) {
    const [acteurs] = await db.execute(
        'SELECT email FROM users WHERE id = ?',
        [req.session.userId]
    );
    await db.execute(
        'INSERT INTO journal_activite (user_id, email, action, detail) VALUES (?, ?, ?, ?)',
        [req.session.userId, acteurs[0].email, action, detail]
    );
}

async function trouverCible(req) {
    const [users] = await db.execute(
        'SELECT id, email, role, actif FROM users WHERE id = ?',
        [req.params.id]
    );
    return users[0];
}

function refuser(res, message, status) {
    return res.status(status).render('error', { message });
}

async function liste(req, res) {
    const [utilisateurs] = await db.execute(
        'SELECT id, email, role, actif, created_at FROM users ORDER BY created_at DESC, id DESC'
    );
    return res.render('admin/utilisateurs', {
        utilisateurs: utilisateurs.map(u => ({ ...u, created_at: dateFR(u.created_at) }))
    });
}

async function changerRole(req, res) {
    const role = req.body.role;
    if (role !== 'admin' && role !== 'utilisateur') {
        return refuser(res, 'Rôle invalide.', 400);
    }
    const cible = await trouverCible(req);
    if (!cible) {
        return refuser(res, 'Utilisateur introuvable.', 404);
    }
    if (cible.role === 'super_admin' || cible.id === req.session.userId) {
        return refuser(res, 'Le compte du super administrateur ne peut pas être modifié.', 403);
    }
    if (cible.role !== role) {
        await db.execute('UPDATE users SET role = ? WHERE id = ?', [role, cible.id]);
        await journaliser(req, 'role', `${cible.email} : ${cible.role} -> ${role}`);
    }
    return res.redirect('/admin/utilisateurs');
}

async function basculerActif(req, res) {
    const cible = await trouverCible(req);
    if (!cible) {
        return refuser(res, 'Utilisateur introuvable.', 404);
    }
    if (cible.role === 'super_admin' || cible.id === req.session.userId) {
        return refuser(res, 'Le compte du super administrateur ne peut pas être modifié.', 403);
    }
    const actif = cible.actif ? 0 : 1;
    await db.execute('UPDATE users SET actif = ? WHERE id = ?', [actif, cible.id]);
    await journaliser(req, 'compte', `${cible.email} ${actif ? 'réactivé' : 'désactivé'}`);
    return res.redirect('/admin/utilisateurs');
}

async function supprimer(req, res) {
    const cible = await trouverCible(req);
    if (!cible) {
        return refuser(res, 'Utilisateur introuvable.', 404);
    }
    if (cible.role === 'super_admin' || cible.id === req.session.userId) {
        return refuser(res, 'Le compte du super administrateur ne peut pas être supprimé.', 403);
    }
    await db.execute(
        'UPDATE documents SET user_id = ? WHERE user_id = ?',
        [req.session.userId, cible.id]
    );
    await db.execute('DELETE FROM users WHERE id = ?', [cible.id]);
    await journaliser(req, 'compte', `${cible.email} supprimé (ses documents sont conservés)`);
    return res.redirect('/admin/utilisateurs');
}

async function journal(req, res) {
    const [lignes] = await db.execute(
        'SELECT id, email, action, detail, created_at FROM journal_activite ORDER BY id DESC LIMIT 100'
    );
    return res.render('admin/journal', {
        lignes: lignes.map(l => ({ ...l, created_at: new Date(l.created_at).toLocaleString('fr-FR') }))
    });
}

module.exports = { liste, changerRole, basculerActif, supprimer, journal };