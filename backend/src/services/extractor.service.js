const { getFirecrawlClient } = require('./firecrawl.client');
const prisma = require('./prisma.service');

/**
 * Normalizes a URL to ensure it has a valid protocol
 */
const normalizeUrl = (url) => {
  if (!url) return null;
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return `https://${url}`;
  }
  return url;
};

/**
 * Extracts content from Homepage, About, Team, and Leadership pages
 */
async function extractWebsiteContent(companyId, rawWebsiteUrl) {
  const website = normalizeUrl(rawWebsiteUrl);
  if (!website) {
    throw new Error('Valid website URL is required for extraction.');
  }

  const firecrawl = getFirecrawlClient();
  console.log(
    `Starting website extraction for ${website} (Company ID: ${companyId})`
  );

  // Define the common paths we want to try to scrape
  const pathsToScrape = [
    '', // Homepage
    '/about',
    '/about-us',
    '/team',
    '/our-team',
    '/leadership',
  ];

  let combinedMarkdown = `# Extraction Results for ${website}\n\n`;
  let successCount = 0;

  // We'll scrape concurrently but handle failures for each path individually
  const scrapePromises = pathsToScrape.map(async (path) => {
    // Basic formatting to avoid trailing slashes double-up
    const targetUrl = website.endsWith('/')
      ? `${website.slice(0, -1)}${path}`
      : `${website}${path}`;

    try {
      const response = await firecrawl.scrapeUrl(targetUrl, {
        formats: ['markdown'],
      });

      if (response && response.markdown) {
        // Firecrawl js SDK returns the shape directly at root sometimes instead of nested in `data` or `success` flag
        return {
          path: path || '/ (Homepage)',
          url: targetUrl,
          markdown: response.markdown,
          success: true,
        };
      }
      return { success: false, url: targetUrl, reason: 'No markdown returned' };
    } catch (error) {
      // It's normal for /team or /leadership to return 404 or fail
      return { success: false, url: targetUrl, reason: error.message };
    }
  });

  const results = await Promise.all(scrapePromises);

  // Compile the results
  for (const result of results) {
    if (result.success) {
      successCount++;
      combinedMarkdown += `## Section: ${result.path}\nURL: ${result.url}\n\n`;
      combinedMarkdown += `${result.markdown}\n\n---\n\n`;
    } else {
      console.log(
        `Scrape failed or skipped for ${result.url}: ${result.reason}`
      );
    }
  }

  if (successCount === 0) {
    throw new Error(
      'Failed to extract markdown from any of the requested paths.'
    );
  }

  // Persist the markdown to the database
  let updatedCompany = null;
  if (companyId) {
    try {
      updatedCompany = await prisma.company.update({
        where: { id: companyId },
        data: { markdown: combinedMarkdown },
      });
      console.log(
        `Successfully updated Company ${companyId} with extracted markdown.`
      );
    } catch (dbError) {
      console.error('Failed to persist markdown to database:', dbError);
      throw new Error(
        'Website extracted successfully, but failed to persist to the database.'
      );
    }
  }

  return {
    success: true,
    pagesExtracted: successCount,
    markdown: combinedMarkdown,
    company: updatedCompany,
  };
}

module.exports = { extractWebsiteContent };
