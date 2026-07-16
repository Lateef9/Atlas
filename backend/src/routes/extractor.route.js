const express = require('express');
const { extractController } = require('../controllers/extractor.controller');

const router = express.Router();

router.post('/', extractController);

module.exports = router;
