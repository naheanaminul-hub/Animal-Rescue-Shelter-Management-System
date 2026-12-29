const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const initDatabase = async () => {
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

    // Idempotent incremental column migrations for existing databases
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

    console.log('✅ Database schema initialized successfully from database/schema.sql');
  } finally {
    await connection.end();
  }
};

initDatabase().catch((error) => {
  console.error('❌ Failed to initialize database schema:', error.message);
  process.exit(1);
});
