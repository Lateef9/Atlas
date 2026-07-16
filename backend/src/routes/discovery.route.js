const express = require('express');
const { discoveryController } = require('../controllers/discovery.controller');

const router = express.Router();

router.post('/', discoveryController);

module.exports = router;
