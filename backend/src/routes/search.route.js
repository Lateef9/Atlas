const express = require('express');
const { searchController } = require('../controllers/search.controller');

const router = express.Router();

router.post('/', searchController);

module.exports = router;
