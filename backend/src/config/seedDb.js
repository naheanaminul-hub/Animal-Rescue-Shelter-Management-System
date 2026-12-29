const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const seedDatabase = async () => {
  const seedPath = path.resolve(__dirname, '../../../database/seeds/seed.sql');
  const sql = fs.readFileSync(seedPath, 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    console.log('✅ Demo seed data imported successfully from database/seeds/seed.sql');
  } finally {
    await connection.end();
  }
};

seedDatabase().catch((error) => {
  console.error('❌ Failed to run seed script:', error.message);
  process.exit(1);
});
