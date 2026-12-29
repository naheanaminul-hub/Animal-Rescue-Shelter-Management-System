const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { Client: PgClient } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const isPostgres =
  Boolean(process.env.DATABASE_URL) ||
  (process.env.DB_CLIENT || '').toLowerCase() === 'postgres' ||
  (process.env.DB_CLIENT || '').toLowerCase() === 'postgresql';

const seedPostgres = async () => {
  const seedPath = path.resolve(__dirname, '../../../database/seeds/supabase_seed.sql');
  const sql = fs.readFileSync(seedPath, 'utf8');
  const sslDisabled = (process.env.DB_SSL || '').toLowerCase() === 'false';

  const client = new PgClient(
    process.env.DATABASE_URL
      ? {
          connectionString: process.env.DATABASE_URL,
          ssl: sslDisabled ? false : { rejectUnauthorized: false },
        }
      : {
          host: process.env.DB_HOST || 'localhost',
          port: Number(process.env.DB_PORT) || 5432,
          user: process.env.DB_USER || 'postgres',
          password: process.env.DB_PASSWORD || '',
          database: process.env.DB_NAME || 'postgres',
          ssl: sslDisabled ? false : { rejectUnauthorized: false },
        }
  );

  await client.connect();
  try {
    await client.query(sql);
    console.log('✅ Demo seed data imported successfully from database/seeds/supabase_seed.sql');
  } finally {
    await client.end();
  }
};

const seedMysql = async () => {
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

const seedDatabase = async () => {
  if (isPostgres) {
    await seedPostgres();
  } else {
    await seedMysql();
  }
};

seedDatabase().catch((error) => {
  console.error('❌ Failed to run seed script:', error.message);
  process.exit(1);
});
