const { sendSuccess, sendError } = require('../../utils/response');
const { deleteImageAsset } = require('../../config/cloudinary');
const lostFoundModel = require('../lost-found/lostFound.model');
const claimsModel = require('./claims.model');

const cleanOptional = (value) => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};

const submitClaim = async (req, res, next) => {
  try {
    const postId = Number(req.body.post_id);
    const proofDescription =
      typeof req.body.proof_description === 'string' ? req.body.proof_description.trim() : '';
    const identifyingMarks = cleanOptional(req.body.identifying_marks);
    const contactPhone = cleanOptional(req.body.contact_phone) || req.user.phone || null;

    const cleanupUpload = async () => {
      if (req.uploadedImage?.publicId) {
        await deleteImageAsset(req.uploadedImage.publicId);
      }
    };

    if (!Number.isInteger(postId) || postId <= 0) {
      await cleanupUpload();
      return sendError(res, 'A valid report ID is required.', 400);
    }

    if (proofDescription.length < 15) {
      await cleanupUpload();
      return sendError(
        res,
        'Please provide at least 15 characters describing proof of ownership or reunion details.',
        400
      );
    }

    const post = await lostFoundModel.findPostById(postId);
    if (!post) {
      await cleanupUpload();
      return sendError(res, 'Lost & found report not found.', 404);
    }

    if (post.status !== 'active') {
      await cleanupUpload();
      return sendError(res, 'This report is already marked as reunited/resolved.', 400);
    }

    if (post.user_id === req.user.id) {
      await cleanupUpload();
      return sendError(res, 'You cannot submit an ownership claim on your own report.', 400);
    }

    const existingPending = await claimsModel.findExistingPendingClaim(postId, req.user.id);
    if (existingPending) {
      await cleanupUpload();
      return sendError(
        res,
        'You already have a pending ownership claim for this report.',
        409
      );
    }

    const proofImageUrl = req.uploadedImage?.imageUrl || cleanOptional(req.body.proof_image_url);
    const proofImagePublicId = req.uploadedImage?.publicId || null;

    const claim = await claimsModel.createClaim({
      post_id: postId,
      claimant_id: req.user.id,
      proof_description: proofDescription,
      identifying_marks: identifyingMarks,
      contact_phone: contactPhone,
      proof_image_url: proofImageUrl,
      proof_image_public_id: proofImagePublicId,
    });

    return sendSuccess(
      res,
      { claim },
      'Ownership claim submitted for verification.',
      201
    );
  } catch (error) {
    return next(error);
  }
};

const getClaims = async (req, res, next) => {
  try {
    const scope = typeof req.query.scope === 'string' ? req.query.scope.toLowerCase() : 'received';
    const status = typeof req.query.status === 'string' ? req.query.status.toLowerCase() : 'all';

    const result = await claimsModel.listClaims({
      userId: req.user.id,
      role: req.user.role,
      scope,
      status,
    });

    return sendSuccess(res, result, 'Ownership claims fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getPostClaims = async (req, res, next) => {
  try {
    const postId = Number(req.params.postId);
    if (!Number.isInteger(postId) || postId <= 0) {
      return sendError(res, 'Invalid report ID.', 400);
    }

    const post = await lostFoundModel.findPostById(postId);
    if (!post) {
      return sendError(res, 'Lost & found report not found.', 404);
    }

    const canViewAll = post.user_id === req.user.id || req.user.role === 'admin';
    const claims = await claimsModel.listClaimsByPost(postId, {
      onlyClaimantId: canViewAll ? null : req.user.id,
    });

    return sendSuccess(
      res,
      { claims, canReview: canViewAll },
      'Post claims fetched successfully.'
    );
  } catch (error) {
    return next(error);
  }
};

const reviewClaim = async (req, res, next) => {
  try {
    const claimId = Number(req.params.id);
    if (!Number.isInteger(claimId) || claimId <= 0) {
      return sendError(res, 'Invalid claim ID.', 400);
    }

    const existing = await claimsModel.findClaimById(claimId);
    if (!existing) {
      return sendError(res, 'Ownership claim not found.', 404);
    }

    const isPostOwner = existing.post_owner_id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isPostOwner && !isAdmin) {
      return sendError(
        res,
        'Only the report owner or an administrator can verify this claim.',
        403
      );
    }

    const status = typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!['approved', 'rejected'].includes(status)) {
      return sendError(res, 'Review status must be either "approved" or "rejected".', 400);
    }

    const reviewerNotes = cleanOptional(req.body.reviewer_notes);
    const result = await claimsModel.reviewClaim(claimId, {
      status,
      reviewerId: req.user.id,
      reviewerNotes,
    });

    if (result.error) {
      return sendError(res, result.error, result.statusCode || 400);
    }

    const message =
      status === 'approved'
        ? 'Ownership claim approved and the report has been marked as reunited.'
        : 'Ownership claim rejected.';

    return sendSuccess(res, { claim: result.claim }, message);
  } catch (error) {
    return next(error);
  }
};

const deleteClaim = async (req, res, next) => {
  try {
    const claimId = Number(req.params.id);
    if (!Number.isInteger(claimId) || claimId <= 0) {
      return sendError(res, 'Invalid claim ID.', 400);
    }

    const existing = await claimsModel.findClaimById(claimId);
    if (!existing) {
      return sendError(res, 'Ownership claim not found.', 404);
    }

    const isClaimant = existing.claimant_id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isClaimant && !isAdmin) {
      return sendError(res, 'You do not have permission to withdraw this claim.', 403);
    }

    if (isClaimant && !isAdmin && existing.status !== 'pending') {
      return sendError(res, 'Only pending claims can be withdrawn.', 400);
    }

    await claimsModel.deleteClaim(claimId);
    if (existing.proof_image_public_id) {
      await deleteImageAsset(existing.proof_image_public_id);
    }

    return sendSuccess(res, null, 'Ownership claim withdrawn successfully.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  submitClaim,
  getClaims,
  getPostClaims,
  reviewClaim,
  deleteClaim,
};
