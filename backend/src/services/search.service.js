const prisma = require('./prisma.service');
const { extractSearchCriteria } = require('./planner/planner.service');
const { runDiscovery } = require('./discovery.service');
const { extractWebsiteContent } = require('./extractor.service');
const {
  runExtractionAgent,
} = require('./extraction-agent/extraction-agent.service');
const { runNewsAgent } = require('./news-agent/news-agent.service');
const { runResearchAgent } = require('./research-agent/research-agent.service');

async function searchApiPipeline(userQuery) {
  if (!userQuery || typeof userQuery !== 'string') {
    throw new Error('Valid search query string is required.');
  }

  // 1. Check cache (database)
  const existingHistory = await prisma.searchHistory.findFirst({
    where: { query: userQuery },
    include: {
      companies: {
        include: {
          persons: true,
          news: true,
        },
      },
    },
  });

  if (existingHistory) {
    console.log(`Cache hit for query: "${userQuery}"`);
    return {
      cached: true,
      query: existingHistory.query,
      resultsCount: existingHistory.resultsCount,
      companies: existingHistory.companies,
    };
  }

  console.log(`Cache miss for query: "${userQuery}". Starting pipeline...`);

  // 2. Planner
  console.log('--- RUNNING PLANNER ---');
  const plannerOutput = await extractSearchCriteria(userQuery);

  // 3. Create Search History record (so discovery can link to it)
  // Actually, discovery.service.js currently creates SearchHistory.
  // Let's create it here and pass it, or just let discovery do it and we update it.
  const searchHistory = await prisma.searchHistory.create({
    data: {
      query: userQuery,
      resultsCount: 0,
    },
  });

  // 4. Discovery
  console.log('--- RUNNING DISCOVERY ---');
  // We need to pass the searchHistoryId to discovery so it links the companies.
  const discoveredCompanies = await runDiscovery(
    plannerOutput,
    searchHistory.id
  );

  // Update results count
  await prisma.searchHistory.update({
    where: { id: searchHistory.id },
    data: { resultsCount: discoveredCompanies.length },
  });

  const fullCompanies = [];

  // Run subsequent agents for each discovered company sequentially (or parallel)
  for (const company of discoveredCompanies) {
    console.log(`\n--- PROCESSING COMPANY: ${company.companyName} ---`);
    try {
      // 5. Firecrawl (Website Extraction)
      console.log('-> Extractor (Firecrawl)');
      try {
        await extractWebsiteContent(company.id, company.website);
      } catch (extErr) {
        console.warn(
          `Skipping Firecrawl/Extraction for ${company.companyName}: ${extErr.message}`
        );
      }

      // 6. Extraction Agent (Founders, leadership, URLs)
      console.log('-> Extraction Agent (Gemini)');
      try {
        await runExtractionAgent(company.id);
      } catch (gemExtErr) {
        console.warn(
          `Skipping Extraction Agent for ${company.companyName}: ${gemExtErr.message}`
        );
      }

      // 7. News Agent (GNews + Gemini Summaries)
      console.log('-> News Agent (GNews + Gemini)');
      try {
        await runNewsAgent(company.id);
      } catch (newsErr) {
        console.warn(
          `Skipping News for ${company.companyName}: ${newsErr.message}`
        );
      }

      // 8. Research Agent (Final Profile Summary)
      console.log('-> Research Agent (Gemini)');
      try {
        await runResearchAgent(company.id, userQuery);
      } catch (resErr) {
        console.warn(
          `Skipping Research for ${company.companyName}: ${resErr.message}`
        );
      }

      // Fetch the updated, complete company profile to return
      const finalCompany = await prisma.company.findUnique({
        where: { id: company.id },
        include: {
          persons: true,
          news: true,
        },
      });

      fullCompanies.push(finalCompany);
    } catch (companyError) {
      console.error(
        `Pipeline failed for ${company.companyName}:`,
        companyError
      );
      // Continue with other companies even if one fails completely
    }
  }

  // 9. Return the full aggregated data
  return {
    cached: false,
    query: userQuery,
    resultsCount: fullCompanies.length,
    companies: fullCompanies,
  };
}

module.exports = { searchApiPipeline };
