const path = require('path');
const fs = require('fs');
const { db } = require('../config/db');
const { calculeDate, dateFin, joursRestants, dateISO, dateFR } = require('../services/statut.service');
const { creerDoc } = require('../models/document.model');

const dossierUploads = path.join(__dirname, '../../uploads');

function supprimerFichier(nom) {
    fs.unlink(path.join(dossierUploads, path.basename(nom)), () => {});
}

async function liste(req, res) {
    const userId = req.session.userId;
    if (!userId) {
        return res.status(401).json({
            message: 'Utilisateur non connecté'
        });
    }
    const [documents] = await db.execute(
        'SELECT * FROM documents'
    );
    const documentsAvecStatut = documents.map(document => ({
        ...document,
        statut: calculeDate(document.date_soumission, document.duree),
        date_fin: dateFR(dateFin(document.date_soumission, document.duree)),
        date_soumission: dateFR(document.date_soumission)
    }));
    const statutFiltre = req.query.statut;
    const documentsFiltres = statutFiltre
        ? documentsAvecStatut.filter(
            document => document.statut === statutFiltre
        )
        : documentsAvecStatut;
    return res.render('documents/index', {
        documents: documentsFiltres,
        statut: statutFiltre || 'tous'
    });
}
async function add_formulaire(req, res) {
    res.render('documents/new');
}
async function create(req, res) {
    const { titre, description, date_soumission, duree } = req.body;
    await creerDoc(
        req.session.userId,
        titre,
        description,
        date_soumission,
        duree,
        req.file ? req.file.filename : null
    );
    res.redirect('/documents');
}

async function detail(req, res) {
    const id = req.params.id;
    const [documents] = await db.execute(
        'SELECT * FROM documents WHERE id = ?',
        [id]
    );
    if (documents.length === 0) {
        return res.status(404).send('Document introuvable');
    }
    const document = documents[0];
    const dateSoumission = document.date_soumission;
    document.statut = calculeDate(
        dateSoumission,
        document.duree
    );
    document.date_fin = dateFR(dateFin(dateSoumission, document.duree));
    document.date_soumission = dateFR(dateSoumission);
    return res.render('documents/show', {
        document,
        joursRestants: document.statut === 'en_cours'
            ? joursRestants(dateSoumission, document.duree)
            : undefined
    });
}
async function update_formulaire(req, res) {
    const id = req.params.id;
    const [documents] = await db.execute(
        'SELECT * FROM documents WHERE id = ?',
        [id]
    );
    if (documents.length === 0) {
        return res.status(404).send('Document introuvable');
    }
    const document = documents[0];
    document.date_soumission = dateISO(document.date_soumission);
    return res.render('documents/edit', {
        document
    });
}
async function update(req, res) {

    const id = req.params.id;

    const { titre, description, date_soumission, duree } = req.body;

    const [anciens] = await db.execute(
        'SELECT fichier FROM documents WHERE id = ?',
        [id]
    );

    if (anciens.length === 0) {
        if (req.file) {
            supprimerFichier(req.file.filename);
        }
        return res.status(404).send('Document introuvable');
    }

    await db.execute(
        `UPDATE documents
         SET titre = ?, description = ?, date_soumission = ?, duree = ?, fichier = COALESCE(?, fichier)
         WHERE id = ?`,
        [titre, description || null, date_soumission, duree, req.file ? req.file.filename : null, id]
    );

    if (req.file && anciens[0].fichier) {
        supprimerFichier(anciens[0].fichier);
    }

    return res.redirect('/documents');
}
async function deleted(req, res){

    const id = req.params.id;

    const [anciens] = await db.execute(
        'SELECT fichier FROM documents WHERE id = ?',
        [id]
    );

    if (anciens.length === 0) {
        return res.status(404).send('Document introuvable');
    }

    await db.execute(
        `DELETE FROM documents WHERE id = ?`,
        [id]
    );

    if (anciens[0].fichier) {
        supprimerFichier(anciens[0].fichier);
    }

    return res.redirect('/documents');
}
async function download(req, res) {
    const [documents] = await db.execute(
        'SELECT fichier FROM documents WHERE id = ?',
        [req.params.id]
    );
    if (documents.length === 0 || !documents[0].fichier) {
        return res.status(404).send('Fichier introuvable');
    }
    return res.sendFile(path.basename(documents[0].fichier), { root: dossierUploads });
}
module.exports = { liste ,add_formulaire,create,detail,update_formulaire,update,deleted,download};