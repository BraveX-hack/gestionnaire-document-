
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const validateInscription = [
    body('email')
        .isEmail().withMessage('Email invalide'),

    body('password')
        .isLength({ min: 8 })
        .withMessage('Le mot de passe doit contenir au moins 8 caractères')
];
const validateConnexion = [
    body('email')
        .notEmpty().withMessage('Email obligatoire'),

    body('password')
        .notEmpty().withMessage('Mot de passe obligatoire')
];
const validateDocument = [
    body('titre')
        .notEmpty().withMessage('Le titre est obligatoire'),

    body('date_soumission')
        .isISO8601().withMessage('Date invalide'),

    body('duree')
        .isInt({ min: 1 })
        .withMessage('La durée doit être un entier positif')
];
function verifierValidation(req, res, next) {

    const erreurs = validationResult(req);

    if (!erreurs.isEmpty()) {
        if (req.file) {
            fs.unlink(req.file.path, () => {});
        }

        let vue = 'documents/new';
        if (req.originalUrl.startsWith('/auth/login')) {
            vue = 'auth/login';
        } else if (req.originalUrl.startsWith('/auth/register')) {
            vue = 'auth/register';
        } else if (req.method === 'PUT') {
            vue = 'documents/edit';
        }

        return res.status(400).render(vue, {
            erreurs: erreurs.array(),
            donnees: req.body,
            document: { ...req.body, id: req.params.id }
        });
    }

    next();
}
module.exports = {
    validateInscription,
    validateConnexion,
    validateDocument,
    verifierValidation
};

