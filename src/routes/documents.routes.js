const express=require('express');
const router=express.Router();
const documentController=require('../controllers/documents.controller');
const {estConnecte,estAdmin}=require('../middlewares/auth.middleware');
const upload=require('../middlewares/upload.middleware');
const {validateDocument,verifierValidation}=require('../middlewares/validate.middleware');

router.use(estConnecte);

router.get('/',documentController.liste);
router.get('/nouveau', estAdmin, documentController.add_formulaire);
router.post('/', estAdmin, upload.single('fichier'), validateDocument, verifierValidation, documentController.create);
router.get('/:id', documentController.detail);
router.get('/:id/modifier', estAdmin, documentController.update_formulaire);
router.get('/:id/download', documentController.download);
router.put('/:id', estAdmin, upload.single('fichier'), validateDocument, verifierValidation, documentController.update);
router.delete('/:id', estAdmin, documentController.deleted);

module.exports=router;