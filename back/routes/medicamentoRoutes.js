const express = require('express');
const router = express.Router();
const medicamentoController = require('../controllers/medicamentoController');

router.get('/', medicamentoController.listMedicamentos);
router.get('/:id', medicamentoController.showMedicamento);
router.post('/', medicamentoController.storeMedicamento);

module.exports = router;