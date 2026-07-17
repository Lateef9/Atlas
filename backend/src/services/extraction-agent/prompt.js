const extractionPrompt = `
You are an expert data extraction AI. 
Your task is to analyze the provided markdown content of a company's website and extract structured data about the company, its founders, and its leadership team.

Please extract the following information:
1. **Company**: The name of the company, a concise description, and any LinkedIn or GitHub URLs belonging to the company itself.
2. **Leadership/Founders**: A list of key individuals (founders, executives, leadership team). For each person, extract their first name, last name, role/title, and any personal LinkedIn or GitHub URLs found.

If a piece of information is not present in the markdown, leave it as null.

Markdown Content to Analyze:
`;

module.exports = { extractionPrompt };
