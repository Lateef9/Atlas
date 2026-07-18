const { getTavilyClient } = require('./tavily.client');
const prisma = require('./prisma.service');

async function runDiscovery(plannerOutput, searchHistoryId = null) {
  const tvly = getTavilyClient();

  // Construct search query from planner output
  const queryParts = [];
  if (plannerOutput.industry) queryParts.push(plannerOutput.industry);
  if (plannerOutput.location) queryParts.push(`in ${plannerOutput.location}`);
  if (plannerOutput.role) queryParts.push(`hiring ${plannerOutput.role}`);
  if (plannerOutput.keywords && plannerOutput.keywords.length > 0) {
    queryParts.push(plannerOutput.keywords.join(' '));
  }

  const searchQuery = queryParts.join(' ');
  console.log(`Running Discovery Agent for query: "${searchQuery}"`);

  // Search the web using Tavily
  let searchResults;
  try {
    const response = await tvly.search(searchQuery, {
      searchDepth: 'basic',
      includeAnswer: false,
      maxResults: 10,
    });
    searchResults = response.results || [];
  } catch (error) {
    console.error('Tavily search failed:', error);
    throw new Error('Failed to search the web using Tavily.');
  }

  // If no searchHistoryId passed, we can still persist local search history for backward compatibility
  if (!searchHistoryId) {
    const history = await prisma.searchHistory.create({
      data: {
        query: searchQuery,
        resultsCount: searchResults.length,
      },
    });
    searchHistoryId = history.id;
  }

  // Map results and persist raw results to the database as Companies
  const companies = [];
  for (const result of searchResults) {
    const companyName = result.title || 'Unknown Company';
    const website = result.url || '';
    const description = result.content || '';

    // Create record in DB
    const newCompany = await prisma.company.create({
      data: {
        name: companyName,
        domain: website,
        description: description,
        searchHistoryId: searchHistoryId,
      },
    });

    companies.push({
      id: newCompany.id,
      companyName: newCompany.name,
      website: newCompany.domain,
      description: newCompany.description,
    });
  }

  return companies;
}

module.exports = { runDiscovery };
