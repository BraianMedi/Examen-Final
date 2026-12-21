const express = require('express');
const router = express.Router();
const profesionalController = require('../controllers/profesionalController');

router.get('/', profesionalController.listProfesionales);
router.get('/:id', profesionalController.showProfesional);
router.post('/', profesionalController.storeProfesional);

module.exports = router;