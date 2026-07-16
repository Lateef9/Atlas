const {
  extractSearchCriteria,
} = require('../services/planner/planner.service');

const plannerController = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res
        .status(400)
        .json({ error: 'Valid query string is required in the request body.' });
    }

    const structuredData = await extractSearchCriteria(query);

    return res.status(200).json(structuredData);
  } catch (error) {
    console.error('Planner Controller Error:', error);
    return res.status(500).json({
      error:
        error.message ||
        'Internal server error processing the planner request.',
    });
  }
};

module.exports = {
  plannerController,
};
