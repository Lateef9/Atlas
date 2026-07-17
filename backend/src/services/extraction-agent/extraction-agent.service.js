const { GoogleGenerativeAI, SchemaType } = require('@google/generative-ai');
const { extractionPrompt } = require('./prompt');
const prisma = require('../prisma.service');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn(
    'Warning: GEMINI_API_KEY is not set in the environment variables.'
  );
}

const genAI = new GoogleGenerativeAI(apiKey || 'dummy-key');

const extractionSchema = {
  type: SchemaType.OBJECT,
  properties: {
    company: {
      type: SchemaType.OBJECT,
      properties: {
        name: { type: SchemaType.STRING, description: 'Company name' },
        description: {
          type: SchemaType.STRING,
          description: 'Brief description of the company',
          nullable: true,
        },
        linkedinUrl: {
          type: SchemaType.STRING,
          description: 'Company LinkedIn URL',
          nullable: true,
        },
        githubUrl: {
          type: SchemaType.STRING,
          description: 'Company GitHub URL',
          nullable: true,
        },
      },
      required: ['name'],
    },
    leadership: {
      type: SchemaType.ARRAY,
      description: 'List of founders and leadership team members',
      items: {
        type: SchemaType.OBJECT,
        properties: {
          firstName: {
            type: SchemaType.STRING,
            description: 'First name of the person',
          },
          lastName: {
            type: SchemaType.STRING,
            description: 'Last name of the person',
            nullable: true,
          },
          role: {
            type: SchemaType.STRING,
            description: 'Job title or role (e.g., CEO, Founder)',
            nullable: true,
          },
          linkedinUrl: {
            type: SchemaType.STRING,
            description: 'Personal LinkedIn URL',
            nullable: true,
          },
          githubUrl: {
            type: SchemaType.STRING,
            description: 'Personal GitHub URL',
            nullable: true,
          },
        },
        required: ['firstName'],
      },
    },
  },
  required: ['company', 'leadership'],
};

const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
  generationConfig: {
    responseMimeType: 'application/json',
    responseSchema: extractionSchema,
  },
});

async function runExtractionAgent(companyId) {
  if (!companyId) {
    throw new Error('Valid companyId is required.');
  }

  // Fetch the company and its markdown
  const companyRecord = await prisma.company.findUnique({
    where: { id: companyId },
  });

  if (!companyRecord) {
    throw new Error(`Company with ID ${companyId} not found.`);
  }

  if (!companyRecord.markdown) {
    throw new Error(
      `No markdown content found for Company ID ${companyId}. Please run the website extractor first.`
    );
  }

  console.log(`Running Extraction Agent for Company: ${companyRecord.name}`);

  // Prompt Gemini
  const prompt = `${extractionPrompt}\n\n${companyRecord.markdown}`;

  let extractedData;
  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    extractedData = JSON.parse(responseText);
  } catch (error) {
    console.error('Gemini extraction failed:', error);
    throw new Error('Failed to extract data using Gemini.');
  }

  // Persist the extracted data
  try {
    // 1. Update the Company
    if (extractedData.company) {
      await prisma.company.update({
        where: { id: companyId },
        data: {
          description:
            extractedData.company.description || companyRecord.description,
          linkedinUrl:
            extractedData.company.linkedinUrl || companyRecord.linkedinUrl,
          githubUrl: extractedData.company.githubUrl || companyRecord.githubUrl,
        },
      });
    }

    // 2. Insert Leadership records
    if (extractedData.leadership && Array.isArray(extractedData.leadership)) {
      for (const person of extractedData.leadership) {
        await prisma.person.create({
          data: {
            firstName: person.firstName,
            lastName: person.lastName || '',
            role: person.role,
            linkedinUrl: person.linkedinUrl,
            githubUrl: person.githubUrl,
            companyId: companyId,
          },
        });
      }
    }
  } catch (dbError) {
    console.error('Database persistence failed:', dbError);
    throw new Error(
      'Data extracted successfully, but failed to persist to the database.'
    );
  }

  return {
    success: true,
    data: extractedData,
  };
}

module.exports = { runExtractionAgent };
