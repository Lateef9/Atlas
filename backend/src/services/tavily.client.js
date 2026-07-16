const { tavily } = require('@tavily/core');

let tvlyClient = null;

const getTavilyClient = () => {
  if (!tvlyClient) {
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      console.warn(
        'Warning: TAVILY_API_KEY is not set in the environment variables.'
      );
    }
    tvlyClient = tavily({ apiKey: apiKey || 'dummy-key' });
  }
  return tvlyClient;
};

module.exports = { getTavilyClient };
