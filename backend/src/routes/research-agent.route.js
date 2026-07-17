const express = require('express');
const {
  researchAgentController,
} = require('../controllers/research-agent.controller');

const router = express.Router();

router.post('/', researchAgentController);

module.exports = router;
