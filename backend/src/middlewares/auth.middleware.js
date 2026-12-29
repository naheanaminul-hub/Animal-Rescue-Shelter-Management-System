const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { sendError } = require('../utils/response');

/**
 * Verifies the Bearer JWT token and loads the latest user record from MySQL.
 */
const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Access denied. No token provided.', 401);
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return sendError(res, 'Invalid or expired token.', 401);
  }

  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, phone, address, avatar_url, role, status, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [decoded.id]
    );

    if (rows.length === 0) {
      return sendError(res, 'Account no longer exists.', 401);
    }

    const user = rows[0];
    if (user.status !== 'active') {
      return sendError(res, 'Your account has been suspended. Please contact support.', 403);
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Restricts route access to specific user roles.
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, 'Forbidden. You do not have permission for this action.', 403);
    }
    return next();
  };
};

module.exports = { verifyToken, authorizeRoles };
