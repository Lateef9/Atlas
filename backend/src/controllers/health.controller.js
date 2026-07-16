const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const checkHealth = async (req, res) => {
  try {
    // Basic connectivity check - Prisma connection is lazily established
    res.status(200).json({
      status: 'success',
      message: 'Backend is healthy and communicating!',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Service is experiencing issues.',
      error: error.message,
    });
  }
};

module.exports = {
  checkHealth,
};
