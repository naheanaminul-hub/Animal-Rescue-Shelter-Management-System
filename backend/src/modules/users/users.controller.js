const bcrypt = require('bcryptjs');
const { sendSuccess, sendError } = require('../../utils/response');
const usersModel = require('./users.model');

const getProfile = async (req, res, next) => {
  try {
    const user = await usersModel.getUserProfile(req.user.id);
    if (!user) {
      return sendError(res, 'User profile not found.', 404);
    }
    return sendSuccess(res, { user }, 'Profile fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, avatar_url } = req.body;
    const trimmedName = typeof name === 'string' ? name.trim() : '';

    if (!trimmedName || trimmedName.length < 2) {
      return sendError(res, 'Full name must be at least 2 characters.', 400);
    }

    const cleanPhone = typeof phone === 'string' && phone.trim() ? phone.trim() : null;
    const cleanAddress = typeof address === 'string' && address.trim() ? address.trim() : null;
    const cleanAvatar =
      typeof avatar_url === 'string' && avatar_url.trim() ? avatar_url.trim() : null;

    if (cleanAvatar && !/^https?:\/\/.+/i.test(cleanAvatar)) {
      return sendError(res, 'Avatar URL must start with http:// or https://.', 400);
    }

    const updatedUser = await usersModel.updateUserProfile(req.user.id, {
      name: trimmedName,
      phone: cleanPhone,
      address: cleanAddress,
      avatar_url: cleanAvatar,
    });

    return sendSuccess(res, { user: updatedUser }, 'Profile updated successfully.');
  } catch (error) {
    return next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (typeof currentPassword !== 'string' || !currentPassword) {
      return sendError(res, 'Current password is required.', 400);
    }

    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      return sendError(res, 'New password must be at least 6 characters long.', 400);
    }

    if (currentPassword === newPassword) {
      return sendError(res, 'New password must be different from your current password.', 400);
    }

    const currentHash = await usersModel.getUserPasswordHash(req.user.id);
    if (!currentHash) {
      return sendError(res, 'User account not found.', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, currentHash);
    if (!isMatch) {
      return sendError(res, 'Current password is incorrect.', 400);
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await usersModel.updateUserPassword(req.user.id, newHash);

    return sendSuccess(res, null, 'Password updated successfully.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
