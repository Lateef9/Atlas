require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const prisma = require('./src/services/prisma.service');

async function testConnection() {
  try {
    console.log('Testing database connection...');
    const companies = await prisma.company.findMany();
    console.log('Connection successful! Found', companies.length, 'companies.');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

testConnection();
