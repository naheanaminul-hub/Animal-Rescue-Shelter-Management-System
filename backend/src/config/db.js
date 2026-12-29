const mysql = require('mysql2/promise');
const { Pool: PgPool, types: pgTypes } = require('pg');

const isPostgres =
  Boolean(process.env.DATABASE_URL) ||
  (process.env.DB_CLIENT || '').toLowerCase() === 'postgres' ||
  (process.env.DB_CLIENT || '').toLowerCase() === 'postgresql';

// Ensure PostgreSQL returns DATE columns as 'YYYY-MM-DD' strings and INT8 counts as JS numbers
pgTypes.setTypeParser(1082, (val) => val);
pgTypes.setTypeParser(20, (val) => (val === null ? null : parseInt(val, 10)));

/**
 * Convert MySQL-style `?` placeholders into PostgreSQL `$1, $2, ...`
 * while preserving any `?` characters inside single-quoted string literals.
 */
const convertPlaceholdersToPg = (sql) => {
  let index = 0;
  let inSingleQuote = false;
  let result = '';

  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    if (ch === "'") {
      if (inSingleQuote && sql[i + 1] === "'") {
        result += "''";
        i += 1;
        continue;
      }
      inSingleQuote = !inSingleQuote;
      result += ch;
    } else if (ch === '?' && !inSingleQuote) {
      index += 1;
      result += `$${index}`;
    } else {
      result += ch;
    }
  }

  return result;
};

/**
 * Normalize SQL for PostgreSQL:
 * - Convert `?` placeholders to `$1, $2, ...`
 * - Use case-insensitive `ILIKE` in place of `LIKE` to match MySQL collation behavior
 * - Append `RETURNING id` on INSERT statements so `result.insertId` works identically to mysql2
 */
const preparePgQuery = (sql) => {
  let pgSql = convertPlaceholdersToPg(sql);
  pgSql = pgSql.replace(/\bLIKE\b/g, 'ILIKE');

  const trimmed = pgSql.trim();
  const isInsert = /^INSERT\s+INTO\b/i.test(trimmed);
  const hasReturning = /\bRETURNING\b/i.test(trimmed);

  if (isInsert && !hasReturning) {
    pgSql = `${trimmed.replace(/;\s*$/, '')} RETURNING id`;
  }

  return { pgSql, isInsert };
};

const wrapPgResult = (res, sql) => {
  const trimmed = sql.trim();
  if (/^(INSERT|UPDATE|DELETE)\b/i.test(trimmed)) {
    const firstRow = res.rows && res.rows[0] ? res.rows[0] : null;
    const meta = {
      insertId: firstRow && firstRow.id !== undefined ? firstRow.id : null,
      affectedRows: res.rowCount || 0,
    };
    return [meta, res.fields];
  }
  return [res.rows, res.fields];
};

const mapPgError = (err) => {
  if (err && err.code === '23505') {
    err.pgCode = err.code;
    err.code = 'ER_DUP_ENTRY';
  }
  return err;
};

const createPostgresPool = () => {
  const sslDisabled = (process.env.DB_SSL || '').toLowerCase() === 'false';
  const config = process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: sslDisabled ? false : { rejectUnauthorized: false },
        max: 10,
      }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'postgres',
        ssl: sslDisabled ? false : { rejectUnauthorized: false },
        max: 10,
      };

  const pgPool = new PgPool(config);

  const executeOnTarget = async (target, sql, params = []) => {
    const { pgSql } = preparePgQuery(sql);
    try {
      const res = await target.query(pgSql, params);
      return wrapPgResult(res, sql);
    } catch (err) {
      throw mapPgError(err);
    }
  };

  return {
    query: (sql, params = []) => executeOnTarget(pgPool, sql, params),
    execute: (sql, params = []) => executeOnTarget(pgPool, sql, params),
    getConnection: async () => {
      const client = await pgPool.connect();
      return {
        query: (sql, params = []) => executeOnTarget(client, sql, params),
        execute: (sql, params = []) => executeOnTarget(client, sql, params),
        beginTransaction: () => client.query('BEGIN'),
        commit: () => client.query('COMMIT'),
        rollback: () => client.query('ROLLBACK'),
        release: () => client.release(),
      };
    },
    end: () => pgPool.end(),
  };
};

const createMysqlPool = () => {
  const sslEnabled = (process.env.DB_SSL || '').toLowerCase() === 'true';
  return mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'animal_rescue_db',
    dateStrings: ['DATE'],
    ssl: sslEnabled ? { rejectUnauthorized: false } : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
};

const pool = isPostgres ? createPostgresPool() : createMysqlPool();

const testDbConnection = async () => {
  try {
    const connection = await pool.getConnection();
    await connection.query('SELECT 1');
    console.log(
      isPostgres
        ? '✅ Supabase PostgreSQL database connected successfully.'
        : '✅ MySQL database connected successfully.'
    );
    connection.release();
    return true;
  } catch (error) {
    console.error(
      isPostgres ? '❌ PostgreSQL connection failed:' : '❌ MySQL connection failed:',
      error.message
    );
    return false;
  }
};

module.exports = { pool, testDbConnection, isPostgres };
