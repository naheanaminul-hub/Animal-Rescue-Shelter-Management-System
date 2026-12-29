const { pool } = require('../../config/db');

const SAFE_USER_FIELDS =
  'id, name, email, phone, address, avatar_url, role, status, created_at, updated_at';

const getUserProfile = async (id) => {
  const [rows] = await pool.query(
    `SELECT ${SAFE_USER_FIELDS} FROM users WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
};

const getUserPasswordHash = async (id) => {
  const [rows] = await pool.query(
    'SELECT password_hash FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] ? rows[0].password_hash : null;
};

const updateUserProfile = async (id, { name, phone, address, avatar_url }) => {
  await pool.query(
    `UPDATE users
     SET name = ?, phone = ?, address = ?, avatar_url = ?
     WHERE id = ?`,
    [name, phone, address, avatar_url, id]
  );
  return getUserProfile(id);
};

const updateUserPassword = async (id, passwordHash) => {
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
};

module.exports = {
  getUserProfile,
  getUserPasswordHash,
  updateUserProfile,
  updateUserPassword,
};
