const { GoogleGenerativeAI } = require('@google/generative-ai');
const { newsSummaryPrompt } = require('./prompt');
const prisma = require('../prisma.service');

const geminiApiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(geminiApiKey || 'dummy-key');
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

async function runNewsAgent(companyId) {
  if (!companyId) {
    throw new Error('Valid companyId is required to fetch news.');
  }

  // 1. Fetch Company details
  const company = await prisma.company.findUnique({
    where: { id: companyId },
  });

  if (!company) {
    throw new Error(`Company with ID ${companyId} not found.`);
  }

  const gnewsApiKey = process.env.GNEWS_API_KEY;
  if (!gnewsApiKey) {
    console.warn(
      'Warning: GNEWS_API_KEY is not set. Searching news will fail.'
    );
  }

  console.log(`Running News Agent for Company: ${company.name}`);

  // 2. Fetch Recent Articles from GNews API
  let articles = [];
  try {
    // Search for articles matching the company name. Limiting to 3 to save time/tokens.
    const url = `https://gnews.io/api/v4/search?q="${encodeURIComponent(company.name)}"&lang=en&max=3&apikey=${gnewsApiKey}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.errors) {
      throw new Error(data.errors.join(', '));
    }

    articles = data.articles || [];
  } catch (error) {
    console.error('GNews API fetch failed:', error);
    throw new Error('Failed to fetch recent articles from GNews.');
  }

  if (articles.length === 0) {
    return {
      success: true,
      message: `No recent news found for ${company.name}.`,
      savedNews: [],
    };
  }

  // 3. Generate AI Summaries and 4. Store Summaries
  const savedNewsRecords = [];

  for (const article of articles) {
    const title = article.title || '';
    const description = article.description || '';
    const articleUrl = article.url || '';
    const publishedAt = article.publishedAt
      ? new Date(article.publishedAt)
      : new Date();

    let aiSummary = description; // Fallback to raw description
    try {
      const prompt = `${newsSummaryPrompt}\n\nTitle: ${title}\nDescription: ${description}`;
      const result = await model.generateContent(prompt);
      aiSummary = result.response.text().trim();
    } catch (aiError) {
      console.error(
        'Gemini summarization failed for an article, using fallback description:',
        aiError
      );
    }

    try {
      // Store in PostgreSQL
      const newsRecord = await prisma.news.create({
        data: {
          title: title,
          content: aiSummary,
          url: articleUrl,
          publishedAt: publishedAt,
          companyId: companyId,
        },
      });
      savedNewsRecords.push(newsRecord);
    } catch (dbError) {
      console.error('Failed to save news record to database:', dbError);
    }
  }

  return {
    success: true,
    message: `Successfully fetched and summarized ${savedNewsRecords.length} articles.`,
    savedNews: savedNewsRecords,
  };
}

module.exports = { runNewsAgent };
