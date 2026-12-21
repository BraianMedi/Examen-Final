const express = require('express');
const router = express.Router();
const pacienteController = require('../controllers/pacienteController');

router.get('/', pacienteController.listPacientes);
router.get('/:id', pacienteController.showPaciente);
router.post('/', pacienteController.storePaciente);

module.exports = router;