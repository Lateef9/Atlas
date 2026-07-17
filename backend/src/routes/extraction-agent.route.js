const express = require('express');
const {
  extractionAgentController,
} = require('../controllers/extraction-agent.controller');

const router = express.Router();

router.post('/', extractionAgentController);

module.exports = router;
