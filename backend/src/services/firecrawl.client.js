const FirecrawlApp = require('@mendable/firecrawl-js').default;

let firecrawlClient = null;

const getFirecrawlClient = () => {
  if (!firecrawlClient) {
    const apiKey = process.env.FIRECRAWL_API_KEY;
    if (!apiKey) {
      console.warn(
        'Warning: FIRECRAWL_API_KEY is not set in the environment variables.'
      );
    }
    // Will throw if apiKey is not provided or valid when actually attempting to scrape,
    // but initializing is fine.
    firecrawlClient = new FirecrawlApp({ apiKey: apiKey || 'dummy-key' });
  }
  return firecrawlClient;
};

module.exports = { getFirecrawlClient };
