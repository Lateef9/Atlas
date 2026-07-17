const {
  runResearchAgent,
} = require('../services/research-agent/research-agent.service');

const researchAgentController = async (req, res) => {
  try {
    const { companyId, userQueryContext } = req.body;

    if (!companyId || typeof companyId !== 'string') {
      return res.status(400).json({
        error: 'Valid companyId string is required in the request body.',
      });
    }

    const researchResult = await runResearchAgent(companyId, userQueryContext);

    return res.status(200).json(researchResult);
  } catch (error) {
    console.error('Research Agent Controller Error:', error);
    return res.status(500).json({
      error:
        error.message ||
        'Internal server error processing the research agent request.',
    });
  }
};

module.exports = {
  researchAgentController,
};
