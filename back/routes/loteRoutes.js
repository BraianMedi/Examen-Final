const express = require('express');
const router = express.Router();
const loteController = require('../controllers/loteController');

router.get('/', loteController.listLotes);
router.get('/fefo', loteController.listLotesFEFO);
router.get('/fefo/:idMedicamento', loteController.listLotesFEFO);
router.get('/:id', loteController.showLote);
router.post('/', loteController.storeLote);

module.exports = router;