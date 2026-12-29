const { sendSuccess, sendError } = require('../../utils/response');
const { deleteImageAsset } = require('../../config/cloudinary');
const adminModel = require('./admin.model');
const lostFoundModel = require('../lost-found/lostFound.model');
const claimsModel = require('../ownership-claims/claims.model');
const adoptionsModel = require('../adoptions/adoptions.model');
const marketplaceModel = require('../marketplace/marketplace.model');
const rescuesModel = require('../rescues/rescues.model');
const sheltersModel = require('../shelters/shelters.model');

const ALLOWED_ROLES = ['user', 'volunteer', 'shelter_staff', 'admin'];
const ALLOWED_USER_STATUSES = ['active', 'suspended', 'banned'];
const ALLOWED_LF_STATUSES = ['active', 'resolved'];
const ALLOWED_MP_STATUSES = ['active', 'sold', 'inactive'];
const ALLOWED_RESCUE_STATUSES = ['reported', 'dispatched', 'rescued', 'closed'];
const ALLOWED_SHELTER_STATUSES = ['active', 'full', 'inactive'];

const parseId = (raw) => {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
};

const cleanReason = (val) => {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed ? trimmed : null;
};

// ============================================================
// KPI Summary
// ============================================================
const getStats = async (req, res, next) => {
  try {
    const stats = await adminModel.getPlatformStats();
    return sendSuccess(res, { stats }, 'Platform KPI summary fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// Users Management
// ============================================================
const getUsers = async (req, res, next) => {
  try {
    const data = await adminModel.listUsers({
      search: req.query.search,
      role: typeof req.query.role === 'string' ? req.query.role.toLowerCase() : undefined,
      status: typeof req.query.status === 'string' ? req.query.status.toLowerCase() : undefined,
      page: req.query.page,
      limit: req.query.limit,
    });
    return sendSuccess(res, data, 'Users fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const userId = parseId(req.params.id);
    if (!userId) return sendError(res, 'Invalid user ID.', 400);

    const nextRole = typeof req.body.role === 'string' ? req.body.role.trim().toLowerCase() : '';
    if (!ALLOWED_ROLES.includes(nextRole)) {
      return sendError(res, 'Role must be user, volunteer, shelter_staff, or admin.', 400);
    }

    if (userId === req.user.id && nextRole !== 'admin') {
      return sendError(res, 'You cannot remove your own admin role.', 400);
    }

    const existing = await adminModel.findUserById(userId);
    if (!existing) return sendError(res, 'User not found.', 404);

    const user = await adminModel.updateUserRole(userId, nextRole);
    return sendSuccess(res, { user }, `User role updated to ${nextRole}.`);
  } catch (error) {
    return next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const userId = parseId(req.params.id);
    if (!userId) return sendError(res, 'Invalid user ID.', 400);

    const nextStatus =
      typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!ALLOWED_USER_STATUSES.includes(nextStatus)) {
      return sendError(res, 'Status must be active, suspended, or banned.', 400);
    }

    if (userId === req.user.id && nextStatus !== 'active') {
      return sendError(res, 'You cannot suspend or ban your own account.', 400);
    }

    const existing = await adminModel.findUserById(userId);
    if (!existing) return sendError(res, 'User not found.', 404);

    const user = await adminModel.updateUserStatus(userId, nextStatus);
    return sendSuccess(res, { user }, `User account marked as ${nextStatus}.`);
  } catch (error) {
    return next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const userId = parseId(req.params.id);
    if (!userId) return sendError(res, 'Invalid user ID.', 400);

    if (userId === req.user.id) {
      return sendError(res, 'You cannot delete your own administrator account.', 400);
    }

    const existing = await adminModel.findUserById(userId);
    if (!existing) return sendError(res, 'User not found.', 404);

    await adminModel.deleteUser(userId);
    return sendSuccess(res, null, 'User account deleted successfully.');
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// Lost & Found Moderation
// ============================================================
const getLostFound = async (req, res, next) => {
  try {
    const data = await adminModel.listLostFound({
      search: req.query.search,
      type: typeof req.query.type === 'string' ? req.query.type.toLowerCase() : undefined,
      status: typeof req.query.status === 'string' ? req.query.status.toLowerCase() : undefined,
      page: req.query.page,
      limit: req.query.limit,
    });
    return sendSuccess(res, data, 'Lost & found reports fetched.');
  } catch (error) {
    return next(error);
  }
};

const updateLostFoundStatus = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid report ID.', 400);

    const status = typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!ALLOWED_LF_STATUSES.includes(status)) {
      return sendError(res, 'Status must be active or resolved.', 400);
    }

    const existing = await lostFoundModel.findPostById(id);
    if (!existing) return sendError(res, 'Lost & found report not found.', 404);

    const post = await lostFoundModel.updatePostStatus(id, status);
    return sendSuccess(res, { post }, `Report updated to ${status}.`);
  } catch (error) {
    return next(error);
  }
};

const deleteLostFound = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid report ID.', 400);

    const existing = await lostFoundModel.findPostById(id);
    if (!existing) return sendError(res, 'Lost & found report not found.', 404);

    await lostFoundModel.deletePost(id);
    if (existing.image_public_id) await deleteImageAsset(existing.image_public_id);
    return sendSuccess(res, null, 'Lost & found report deleted.');
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// Ownership Claims Moderation
// ============================================================
const getClaims = async (req, res, next) => {
  try {
    const data = await adminModel.listClaims({
      search: req.query.search,
      status: typeof req.query.status === 'string' ? req.query.status.toLowerCase() : undefined,
      page: req.query.page,
      limit: req.query.limit,
    });
    return sendSuccess(res, data, 'Ownership claims fetched.');
  } catch (error) {
    return next(error);
  }
};

const reviewClaim = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid claim ID.', 400);

    const decision =
      typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!['approved', 'rejected'].includes(decision)) {
      return sendError(res, 'Decision must be approved or rejected.', 400);
    }

    const result = await claimsModel.reviewClaim(id, {
      status: decision,
      reviewerId: req.user.id,
      reviewerNotes: cleanReason(req.body.reason || req.body.reviewer_notes),
    });

    if (result.error) return sendError(res, result.error, result.statusCode || 400);
    return sendSuccess(res, { claim: result.claim }, `Ownership claim ${decision}.`);
  } catch (error) {
    return next(error);
  }
};

const deleteClaim = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid claim ID.', 400);

    const existing = await claimsModel.findClaimById(id);
    if (!existing) return sendError(res, 'Ownership claim not found.', 404);

    await claimsModel.deleteClaim(id);
    if (existing.proof_image_public_id) await deleteImageAsset(existing.proof_image_public_id);
    return sendSuccess(res, null, 'Ownership claim deleted.');
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// Adoption Requests Moderation
// ============================================================
const getAdoptions = async (req, res, next) => {
  try {
    const data = await adminModel.listAdoptions({
      search: req.query.search,
      status: typeof req.query.status === 'string' ? req.query.status.toLowerCase() : undefined,
      page: req.query.page,
      limit: req.query.limit,
    });
    return sendSuccess(res, data, 'Adoption requests fetched.');
  } catch (error) {
    return next(error);
  }
};

const reviewAdoption = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid adoption request ID.', 400);

    const decision =
      typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!['approved', 'rejected'].includes(decision)) {
      return sendError(res, 'Decision must be approved or rejected.', 400);
    }

    const result = await adoptionsModel.reviewRequest(id, {
      status: decision,
      reviewerId: req.user.id,
      reviewerNotes: cleanReason(req.body.reason || req.body.reviewer_notes),
    });

    if (result.error) return sendError(res, result.error, result.statusCode || 400);
    return sendSuccess(res, { request: result.request }, `Adoption request ${decision}.`);
  } catch (error) {
    return next(error);
  }
};

const deleteAdoption = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid adoption request ID.', 400);

    const deleted = await adminModel.deleteAdoptionRequest(id);
    if (!deleted) return sendError(res, 'Adoption request not found.', 404);
    return sendSuccess(res, null, 'Adoption request deleted.');
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// Marketplace Moderation
// ============================================================
const getMarketplace = async (req, res, next) => {
  try {
    const data = await adminModel.listMarketplace({
      search: req.query.search,
      category: typeof req.query.category === 'string' ? req.query.category.toLowerCase() : undefined,
      status: typeof req.query.status === 'string' ? req.query.status.toLowerCase() : undefined,
      page: req.query.page,
      limit: req.query.limit,
    });
    return sendSuccess(res, data, 'Marketplace listings fetched.');
  } catch (error) {
    return next(error);
  }
};

const updateMarketplaceStatus = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid listing ID.', 400);

    const status = typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!ALLOWED_MP_STATUSES.includes(status)) {
      return sendError(res, 'Status must be active, sold, or inactive.', 400);
    }

    const existing = await marketplaceModel.findListingById(id);
    if (!existing) return sendError(res, 'Marketplace listing not found.', 404);

    const listing = await marketplaceModel.updateListingStatus(id, status);
    return sendSuccess(res, { listing }, `Listing marked as ${status}.`);
  } catch (error) {
    return next(error);
  }
};

const deleteMarketplace = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid listing ID.', 400);

    const existing = await marketplaceModel.findListingById(id);
    if (!existing) return sendError(res, 'Marketplace listing not found.', 404);

    await marketplaceModel.deleteListing(id);
    if (existing.image_public_id) await deleteImageAsset(existing.image_public_id);
    return sendSuccess(res, null, 'Marketplace listing deleted.');
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// Rescue Requests Moderation
// ============================================================
const getRescues = async (req, res, next) => {
  try {
    const data = await adminModel.listRescues({
      search: req.query.search,
      severity: typeof req.query.severity === 'string' ? req.query.severity.toLowerCase() : undefined,
      status: typeof req.query.status === 'string' ? req.query.status.toLowerCase() : undefined,
      page: req.query.page,
      limit: req.query.limit,
    });
    return sendSuccess(res, data, 'Rescue reports fetched.');
  } catch (error) {
    return next(error);
  }
};

const updateRescueStatus = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid rescue ID.', 400);

    const status = typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!ALLOWED_RESCUE_STATUSES.includes(status)) {
      return sendError(res, 'Status must be reported, dispatched, rescued, or closed.', 400);
    }

    const existing = await rescuesModel.findRescueById(id);
    if (!existing) return sendError(res, 'Rescue report not found.', 404);

    const rescue = await rescuesModel.updateRescueStatus(id, {
      status,
      resolutionNotes: cleanReason(req.body.reason || req.body.resolution_notes),
      actorId: req.user.id,
    });
    return sendSuccess(res, { rescue }, `Rescue case updated to ${status}.`);
  } catch (error) {
    return next(error);
  }
};

const deleteRescue = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid rescue ID.', 400);

    const existing = await rescuesModel.findRescueById(id);
    if (!existing) return sendError(res, 'Rescue report not found.', 404);

    await rescuesModel.deleteRescue(id);
    if (existing.image_public_id) await deleteImageAsset(existing.image_public_id);
    return sendSuccess(res, null, 'Rescue report deleted.');
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// Shelters Moderation & Verification
// ============================================================
const getShelters = async (req, res, next) => {
  try {
    const data = await adminModel.listShelters({
      search: req.query.search,
      status: typeof req.query.status === 'string' ? req.query.status.toLowerCase() : undefined,
      verified: typeof req.query.verified === 'string' ? req.query.verified.toLowerCase() : undefined,
      page: req.query.page,
      limit: req.query.limit,
    });
    return sendSuccess(res, data, 'Shelters fetched.');
  } catch (error) {
    return next(error);
  }
};

const verifyShelter = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid shelter ID.', 400);

    if (typeof req.body.is_verified !== 'boolean') {
      return sendError(res, 'is_verified boolean field is required.', 400);
    }

    const existing = await sheltersModel.findShelterById(id);
    if (!existing) return sendError(res, 'Shelter not found.', 404);

    const shelter = await adminModel.setShelterVerification(id, req.body.is_verified);
    return sendSuccess(
      res,
      { shelter },
      req.body.is_verified ? 'Shelter verified successfully.' : 'Shelter verification revoked.'
    );
  } catch (error) {
    return next(error);
  }
};

const updateShelterStatus = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid shelter ID.', 400);

    const status = typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!ALLOWED_SHELTER_STATUSES.includes(status)) {
      return sendError(res, 'Status must be active, full, or inactive.', 400);
    }

    const existing = await sheltersModel.findShelterById(id);
    if (!existing) return sendError(res, 'Shelter not found.', 404);

    const shelter = await adminModel.setShelterStatus(id, status);
    return sendSuccess(res, { shelter }, `Shelter status updated to ${status}.`);
  } catch (error) {
    return next(error);
  }
};

const deleteShelter = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return sendError(res, 'Invalid shelter ID.', 400);

    const existing = await sheltersModel.findShelterById(id);
    if (!existing) return sendError(res, 'Shelter not found.', 404);

    await sheltersModel.deleteShelter(id);
    return sendSuccess(res, null, 'Shelter deleted.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getStats,
  getUsers,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  getLostFound,
  updateLostFoundStatus,
  deleteLostFound,
  getClaims,
  reviewClaim,
  deleteClaim,
  getAdoptions,
  reviewAdoption,
  deleteAdoption,
  getMarketplace,
  updateMarketplaceStatus,
  deleteMarketplace,
  getRescues,
  updateRescueStatus,
  deleteRescue,
  getShelters,
  verifyShelter,
  updateShelterStatus,
  deleteShelter,
};
