const { extractWebsiteContent } = require('../services/extractor.service');

const extractController = async (req, res) => {
  try {
    const { companyId, website } = req.body;

    if (!website || typeof website !== 'string') {
      return res.status(400).json({
        error: 'Valid website URL string is required in the request body.',
      });
    }

    // We expect companyId to be able to persist it, though we can make it optional
    if (!companyId) {
      return res.status(400).json({
        error: 'Valid companyId is required to persist the extraction results.',
      });
    }

    const extractionResult = await extractWebsiteContent(companyId, website);

    return res.status(200).json(extractionResult);
  } catch (error) {
    console.error('Extractor Controller Error:', error);
    return res.status(500).json({
      error:
        error.message ||
        'Internal server error processing the extraction request.',
    });
  }
};

module.exports = {
  extractController,
};
