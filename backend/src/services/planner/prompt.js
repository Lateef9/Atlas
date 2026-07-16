const plannerPrompt = `
You are an expert data extraction agent. 
Your task is to extract structured search criteria from a natural language query.

Extract the following information:
- industry: The industry or sector mentioned.
- location: The geographic location mentioned.
- role: Any specific job role or title mentioned.
- keywords: Any other relevant keywords that could help in a search.

Example Query: "Find AI startups in Bangalore."
Output should logically map to:
industry: "AI startups",
location: "Bangalore",
role: null,
keywords: ["startup"]

Query to process:
`;

module.exports = { plannerPrompt };
