const { pool } = require('../../config/db');

const SAFE_USER_FIELDS =
  'id, name, email, phone, address, avatar_url, role, status, created_at, updated_at';

const findUserByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
  return rows[0] || null;
};

const findUserById = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${SAFE_USER_FIELDS} FROM users WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
};

const createUser = async ({ name, email, passwordHash, phone = null, address = null, role = 'user' }) => {
  const [result] = await pool.query(
    `INSERT INTO users (name, email, password_hash, phone, address, role)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, email, passwordHash, phone, address, role]
  );
  return findUserById(result.insertId);
};

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
};
