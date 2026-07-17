const researchPrompt = `
You are an expert market researcher and business analyst AI.
Your task is to synthesize all available data about a company (including its website markdown, known personnel, recent news, and the user's initial search context) into a structured research profile.

Please extract or generate the following information:
1. companySummary: A detailed 2-3 paragraph summary of what the company does, its core products/services, and its mission.
2. founderSummary: A summary of the founders and key leadership, their backgrounds, and their vision (if available).
3. interestingFacts: A list of 3-5 notable, interesting, or unique facts about the company (e.g., funding, notable clients, rapid growth, unique culture).
4. technologyStack: A summary or list of the technologies, frameworks, and infrastructure the company appears to be using, based on their site or job postings.
5. matchReason: Why this company matches the user's original search query. Connect the company's profile to the user's intent.

If a specific piece of information is entirely missing, make a reasonable inference or state that it is not publicly available, but try your best to build a complete profile.
`;

module.exports = { researchPrompt };
