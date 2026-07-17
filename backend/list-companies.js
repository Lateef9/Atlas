require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const prisma = require('./src/services/prisma.service');

async function listCompanies() {
  try {
    const companies = await prisma.company.findMany({ take: 3 });
    console.log('Valid Company IDs you can use:');
    companies.forEach(c => console.log(`- ${c.id} (${c.name})`));
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

listCompanies();