const prisma = require('../src/services/prisma.service');

async function main() {
  console.log('Seeding database with nothing, as requested.');
  // Nothing to seed
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    // Need to end pg pool as well since we are using pg pool
    await prisma.$disconnect();
  });
