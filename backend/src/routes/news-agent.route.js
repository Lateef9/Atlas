const express = require('express');
const { newsAgentController } = require('../controllers/news-agent.controller');

const router = express.Router();

router.post('/', newsAgentController);

module.exports = router;
