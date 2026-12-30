const express = require('express');
const router = express.Router();
const targetController = require('../controllers/targetController');

router.get('/', targetController.getAll);
router.get('/:month/:year', targetController.getOrCreate);
router.post('/', targetController.upsert);
router.delete('/:month/:year', targetController.remove);

module.exports = router;
