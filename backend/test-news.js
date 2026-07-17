require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const prisma = require('./src/services/prisma.service');

async function testNews() {
  try {
    // 1. Manually insert Apple just to test news
    console.log('Inserting Apple into companies...');
    const apple = await prisma.company.create({
      data: { name: 'Apple' }
    });
    
    console.log(`Inserted Apple. Company ID: ${apple.id}`);
    
    // Now you can test it directly!
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

testNews();