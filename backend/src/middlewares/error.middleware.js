const multer = require('multer');
const { sendError } = require('../utils/response');

const notFoundHandler = (req, res) => {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    console.error('[Error]', err);
  } else {
    console.error('[Error]', err.code || err.statusCode || 500, err.message);
  }

  // Malformed JSON request body
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return sendError(res, 'Invalid JSON syntax in request body.', 400);
  }

  if (err.type === 'entity.too.large') {
    return sendError(res, 'Request payload is too large.', 413);
  }

  // Multer upload validation errors
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 'Image size must be 5MB or smaller.', 400);
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return sendError(res, 'Unexpected file upload field.', 400);
    }
    return sendError(res, err.message || 'File upload error.', 400);
  }

  // Database connectivity & schema errors
  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR' || err.code === 'PROTOCOL_CONNECTION_LOST') {
    return sendError(
      res,
      'Database connection is unavailable. Please ensure MySQL is running and configured.',
      503
    );
  }

  if (err.code === 'ER_NO_SUCH_TABLE' || err.code === 'ER_BAD_DB_ERROR') {
    return sendError(
      res,
      'Database tables are not initialized yet. Please run database/schema.sql.',
      503
    );
  }

  // Database constraint errors (safe, non-leaking messages)
  if (err.code === 'ER_DUP_ENTRY') {
    return sendError(res, 'A record with these unique details already exists.', 409);
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    return sendError(res, 'Referenced record does not exist or cannot be modified.', 400);
  }

  if (err.code === 'ER_DATA_TOO_LONG' || err.code === 'ER_TRUNCATED_WRONG_VALUE') {
    return sendError(res, 'One or more input fields contain invalid or overly long values.', 422);
  }

  const statusCode = err.statusCode || err.status || 500;
  const safeMessage =
    isProd && statusCode >= 500
      ? 'An unexpected server error occurred. Please try again later.'
      : err.message || 'Internal Server Error';

  return sendError(res, safeMessage, statusCode, err.errors || null);
};

module.exports = { notFoundHandler, errorHandler };
