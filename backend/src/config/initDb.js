const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { Client: PgClient } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const isPostgres =
  Boolean(process.env.DATABASE_URL) ||
  (process.env.DB_CLIENT || '').toLowerCase() === 'postgres' ||
  (process.env.DB_CLIENT || '').toLowerCase() === 'postgresql';

const initPostgres = async () => {
  const schemaPath = path.resolve(__dirname, '../../../database/supabase_schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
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
    console.log('✅ Supabase PostgreSQL schema initialized from database/supabase_schema.sql');
  } finally {
    await client.end();
  }
};

const initMysql = async () => {
  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    await connection.query(`USE \`${process.env.DB_NAME || 'animal_rescue_db'}\``);

    await connection.query(
      "ALTER TABLE users MODIFY COLUMN status ENUM('active', 'suspended', 'banned') NOT NULL DEFAULT 'active'"
    );

    const [verifiedCol] = await connection.query(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'shelters'
         AND COLUMN_NAME = 'is_verified'`
    );
    if (verifiedCol.length === 0) {
      await connection.query(
        'ALTER TABLE shelters ADD COLUMN is_verified TINYINT(1) NOT NULL DEFAULT 0 AFTER description'
      );
    }

    console.log('✅ MySQL database schema initialized successfully from database/schema.sql');
  } finally {
    await connection.end();
  }
};

const initDatabase = async () => {
  if (isPostgres) {
    await initPostgres();
  } else {
    await initMysql();
  }
};

initDatabase().catch((error) => {
  console.error('❌ Failed to initialize database schema:', error.message);
  process.exit(1);
});
