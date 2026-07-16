const { runDiscovery } = require('../services/discovery.service');

const discoveryController = async (req, res) => {
  try {
    const plannerOutput = req.body;

    if (!plannerOutput || typeof plannerOutput !== 'object') {
      return res.status(400).json({
        error:
          'Valid structured planner output is required in the request body.',
      });
    }

    const discoveredCompanies = await runDiscovery(plannerOutput);

    return res.status(200).json(discoveredCompanies);
  } catch (error) {
    console.error('Discovery Controller Error:', error);
    return res.status(500).json({
      error:
        error.message ||
        'Internal server error processing the discovery request.',
    });
  }
};

module.exports = {
  discoveryController,
};
