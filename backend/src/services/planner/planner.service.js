const { GoogleGenerativeAI, SchemaType } = require('@google/generative-ai');
const { plannerPrompt } = require('./prompt');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn(
    'Warning: GEMINI_API_KEY is not set in the environment variables.'
  );
}

const genAI = new GoogleGenerativeAI(apiKey);

const plannerSchema = {
  type: SchemaType.OBJECT,
  properties: {
    industry: {
      type: SchemaType.STRING,
      description: 'The industry or sector mentioned, or null if not found.',
      nullable: true,
    },
    location: {
      type: SchemaType.STRING,
      description: 'The geographic location mentioned, or null if not found.',
      nullable: true,
    },
    role: {
      type: SchemaType.STRING,
      description:
        'Any specific job role or title mentioned, or null if not found.',
      nullable: true,
    },
    keywords: {
      type: SchemaType.ARRAY,
      description: 'Any other relevant keywords that could help in a search.',
      items: {
        type: SchemaType.STRING,
      },
    },
  },
  required: ['industry', 'location', 'role', 'keywords'],
};

const model = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  generationConfig: {
    responseMimeType: 'application/json',
    responseSchema: plannerSchema,
  },
});

async function extractSearchCriteria(query) {
  if (!query || typeof query !== 'string') {
    throw new Error('Invalid query provided. Must be a non-empty string.');
  }

  const prompt = `${plannerPrompt}"${query}"`;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return JSON.parse(responseText);
  } catch (error) {
    console.error('Error in Planner Service:', error);
    throw new Error('Failed to extract search criteria from query.');
  }
}

module.exports = { extractSearchCriteria };
