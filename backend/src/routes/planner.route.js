const express = require('express');
const { plannerController } = require('../controllers/planner.controller');

const router = express.Router();

router.post('/', plannerController);

module.exports = router;
