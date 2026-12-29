const { sendError } = require('../utils/response');

/**
 * Validates that a route parameter (e.g., :id, :postId) is a positive integer.
 */
const validatePositiveIntParam = (paramName = 'id') => {
  return (req, res, next) => {
    const raw = req.params[paramName];
    if (raw === undefined) return next();

    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed <= 0 || !/^\d+$/.test(String(raw))) {
      return sendError(res, `Invalid ${paramName} parameter. Must be a positive integer.`, 400);
    }
    return next();
  };
};

/**
 * Validates optional page & limit query parameters when provided.
 */
const validatePaginationQuery = (req, res, next) => {
  const { page, limit } = req.query;

  if (page !== undefined && page !== '') {
    const p = Number(page);
    if (!Number.isInteger(p) || p < 1 || p > 10000) {
      return sendError(res, 'Query parameter "page" must be a positive integer.', 400);
    }
  }

  if (limit !== undefined && limit !== '') {
    const l = Number(limit);
    if (!Number.isInteger(l) || l < 1 || l > 50) {
      return sendError(res, 'Query parameter "limit" must be an integer between 1 and 50.', 400);
    }
  }

  return next();
};

module.exports = {
  validatePositiveIntParam,
  validatePaginationQuery,
};
