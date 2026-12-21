const express = require('express');
const router = express.Router();
const recetaController = require('../controllers/recetaController');

router.get('/', recetaController.listRecetas);
router.get('/:id', recetaController.showReceta);
router.post('/', recetaController.storeReceta);

module.exports = router;