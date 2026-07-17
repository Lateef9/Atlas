const { runNewsAgent } = require('../services/news-agent/news-agent.service');

const newsAgentController = async (req, res) => {
  try {
    const { companyId } = req.body;

    if (!companyId || typeof companyId !== 'string') {
      return res.status(400).json({
        error: 'Valid companyId string is required in the request body.',
      });
    }

    const newsResult = await runNewsAgent(companyId);

    return res.status(200).json(newsResult);
  } catch (error) {
    console.error('News Agent Controller Error:', error);
    return res.status(500).json({
      error:
        error.message ||
        'Internal server error processing the news agent request.',
    });
  }
};

module.exports = {
  newsAgentController,
};
