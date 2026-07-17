const {
  runExtractionAgent,
} = require('../services/extraction-agent/extraction-agent.service');

const extractionAgentController = async (req, res) => {
  try {
    const { companyId } = req.body;

    if (!companyId || typeof companyId !== 'string') {
      return res.status(400).json({
        error: 'Valid companyId string is required in the request body.',
      });
    }

    const extractionResult = await runExtractionAgent(companyId);

    return res.status(200).json(extractionResult);
  } catch (error) {
    console.error('Extraction Agent Controller Error:', error);
    return res.status(500).json({
      error:
        error.message ||
        'Internal server error processing the extraction agent request.',
    });
  }
};

module.exports = {
  extractionAgentController,
};
