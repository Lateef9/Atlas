const { searchApiPipeline } = require('../services/search.service');

const searchController = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res
        .status(400)
        .json({ error: 'Valid query string is required in the request body.' });
    }

    const searchResult = await searchApiPipeline(query);

    return res.status(200).json(searchResult);
  } catch (error) {
    console.error('Search API Controller Error:', error);
    return res.status(500).json({
      error:
        error.message || 'Internal server error processing the search request.',
    });
  }
};

module.exports = {
  searchController,
};
