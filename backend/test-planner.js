require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const { extractSearchCriteria } = require('./src/services/planner/planner.service');

async function testPlanner() {
  try {
    console.log('Testing planner service...');
    // Without GEMINI_API_KEY it will throw an API key error, but we can see if it compiles and calls it correctly.
    if (!process.env.GEMINI_API_KEY) {
      console.log('No GEMINI_API_KEY provided. Skipping actual API call.');
      return;
    }
    const result = await extractSearchCriteria('Find AI startups in Bangalore looking for a frontend developer.');
    console.log('Result:', result);
  } catch (error) {
    console.error('Planner test failed:', error);
  }
}

testPlanner();
