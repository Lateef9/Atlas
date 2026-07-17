const { GoogleGenerativeAI, SchemaType } = require('@google/generative-ai');
const { researchPrompt } = require('./prompt');
const prisma = require('../prisma.service');

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || 'dummy-key');

const researchSchema = {
  type: SchemaType.OBJECT,
  properties: {
    companySummary: {
      type: SchemaType.STRING,
      description: 'A detailed 2-3 paragraph summary of the company',
    },
    founderSummary: {
      type: SchemaType.STRING,
      description: 'Summary of the founders and key leadership',
    },
    interestingFacts: {
      type: SchemaType.STRING,
      description:
        'A markdown bulleted list of 3-5 notable facts about the company',
    },
    technologyStack: {
      type: SchemaType.STRING,
      description: 'A summary or list of the technologies and frameworks used',
    },
    matchReason: {
      type: SchemaType.STRING,
      description: 'Why this company matches the user search query',
    },
  },
  required: [
    'companySummary',
    'founderSummary',
    'interestingFacts',
    'technologyStack',
    'matchReason',
  ],
};

const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    responseMimeType: 'application/json',
    responseSchema: researchSchema,
  },
});

async function runResearchAgent(companyId, userQueryContext = '') {
  if (!companyId) {
    throw new Error('Valid companyId is required.');
  }

  // 1. Fetch Company and all its related data
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      persons: true,
      news: true,
    },
  });

  if (!company) {
    throw new Error(`Company with ID ${companyId} not found.`);
  }

  console.log(`Running Research Agent for Company: ${company.name}`);

  // 2. Prepare the context payload
  const contextPayload = {
    name: company.name,
    description: company.description,
    website: company.domain,
    markdownContent: company.markdown
      ? company.markdown.substring(0, 15000)
      : 'No website content available.', // Limit size slightly to avoid token explosion
    personnel: company.persons
      .map(
        (p) =>
          `${p.firstName} ${p.lastName || ''} - ${p.role || 'Unknown Role'}`
      )
      .join(', '),
    recentNews: company.news.map((n) => `${n.title}: ${n.content}`).join('\n'),
    userOriginalQuery: userQueryContext || 'Not explicitly provided.',
  };

  const fullPrompt = `
${researchPrompt}

=== COMPANY DATA ===
Name: ${contextPayload.name}
Website: ${contextPayload.website}
Short Description: ${contextPayload.description}

USER ORIGINAL SEARCH QUERY: ${contextPayload.userOriginalQuery}

PERSONNEL/LEADERSHIP:
${contextPayload.personnel}

RECENT NEWS SUMMARIES:
${contextPayload.recentNews}

WEBSITE MARKDOWN (Truncated):
${contextPayload.markdownContent}
`;

  // 3. Prompt Gemini
  let researchData;
  try {
    const result = await model.generateContent(fullPrompt);
    const responseText = result.response.text();
    researchData = JSON.parse(responseText);
  } catch (error) {
    console.error('Gemini research generation failed:', error);
    throw new Error('Failed to generate research profile using Gemini.');
  }

  // 4. Persist to Database
  try {
    await prisma.company.update({
      where: { id: companyId },
      data: {
        companySummary: researchData.companySummary,
        founderSummary: researchData.founderSummary,
        interestingFacts: researchData.interestingFacts,
        technologyStack: researchData.technologyStack,
        matchReason: researchData.matchReason,
      },
    });
    console.log(
      `Successfully updated Research fields for Company ${company.name}`
    );
  } catch (dbError) {
    console.error('Database persistence failed:', dbError);
    throw new Error(
      'Research generated successfully, but failed to persist to the database.'
    );
  }

  return {
    success: true,
    data: researchData,
  };
}

module.exports = { runResearchAgent };
