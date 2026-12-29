const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendSuccess, sendError } = require('../../utils/response');
const authModel = require('./auth.model');

const SELF_REGISTER_ROLES = ['user', 'volunteer', 'shelter_staff'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, role } = req.body;

    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const selectedRole = SELF_REGISTER_ROLES.includes(role) ? role : 'user';

    if (!trimmedName || trimmedName.length < 2) {
      return sendError(res, 'Full name must be at least 2 characters.', 400);
    }

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return sendError(res, 'Please provide a valid email address.', 400);
    }

    if (typeof password !== 'string' || password.length < 6) {
      return sendError(res, 'Password must be at least 6 characters long.', 400);
    }

    const existingUser = await authModel.findUserByEmail(normalizedEmail);
    if (existingUser) {
      return sendError(res, 'An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const createdUser = await authModel.createUser({
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      phone: typeof phone === 'string' && phone.trim() ? phone.trim() : null,
      address: typeof address === 'string' && address.trim() ? address.trim() : null,
      role: selectedRole,
    });

    const token = generateToken(createdUser);

    return sendSuccess(
      res,
      { token, user: createdUser },
      'Account created successfully.',
      201
    );
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedEmail || typeof password !== 'string' || !password) {
      return sendError(res, 'Email and password are required.', 400);
    }

    const userRecord = await authModel.findUserByEmail(normalizedEmail);
    if (!userRecord) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, userRecord.password_hash);
    if (!isPasswordValid) {
      return sendError(res, 'Invalid email or password.', 401);
    }

    if (userRecord.status !== 'active') {
      return sendError(res, 'Your account has been suspended. Please contact support.', 403);
    }

    const safeUser = sanitizeUser(userRecord);
    const token = generateToken(safeUser);

    return sendSuccess(res, { token, user: safeUser }, 'Signed in successfully.');
  } catch (error) {
    return next(error);
  }
};

const getMe = (req, res) => {
  return sendSuccess(res, { user: req.user }, 'Authenticated user fetched.');
};

module.exports = {
  register,
  login,
  getMe,
};
