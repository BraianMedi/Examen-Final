const express = require('express');
const router = express.Router();
const dispensacionController = require('../controllers/dispensacionController');

router.get('/', dispensacionController.listDispensaciones);
router.get('/:id', dispensacionController.showDispensacion);
router.post('/', dispensacionController.storeDispensacion);

module.exports = router;