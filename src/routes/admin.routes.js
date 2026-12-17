const express=require('express');
const router=express.Router();
const adminController=require('../controllers/admin.controller');
const {estConnecte,estSuperAdmin}=require('../middlewares/auth.middleware');

router.use(estConnecte, estSuperAdmin);

router.get('/utilisateurs', adminController.liste);
router.post('/utilisateurs/:id/role', adminController.changerRole);
router.post('/utilisateurs/:id/actif', adminController.basculerActif);
router.delete('/utilisateurs/:id', adminController.supprimer);
router.get('/journal', adminController.journal);

module.exports=router;