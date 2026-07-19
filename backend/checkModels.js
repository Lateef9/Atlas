const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
async function testModel(modelName) {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent("hello");
    console.log(modelName, "SUCCESS");
  } catch(e) {
    console.log(modelName, "FAILED:", e);
  }
}
async function run() {
  await testModel("gemini-2.5-flash");
}
run();
