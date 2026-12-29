const { sendSuccess, sendError } = require('../../utils/response');
const { deleteImageAsset } = require('../../config/cloudinary');
const lostFoundModel = require('./lostFound.model');

const ALLOWED_TYPES = ['lost', 'found'];
const ALLOWED_GENDERS = ['male', 'female', 'unknown'];
const ALLOWED_STATUSES = ['active', 'resolved'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const cleanOptional = (value) => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};

const validatePostPayload = (body) => {
  const postType = typeof body.post_type === 'string' ? body.post_type.trim().toLowerCase() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const species = typeof body.species === 'string' ? body.species.trim() : '';
  const location = typeof body.location === 'string' ? body.location.trim() : '';
  const eventDate = typeof body.event_date === 'string' ? body.event_date.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const genderRaw = typeof body.gender === 'string' ? body.gender.trim().toLowerCase() : 'unknown';
  const gender = ALLOWED_GENDERS.includes(genderRaw) ? genderRaw : 'unknown';

  if (!ALLOWED_TYPES.includes(postType)) {
    return { error: 'Report type must be either "lost" or "found".' };
  }
  if (!title || title.length < 4) {
    return { error: 'Report title must be at least 4 characters.' };
  }
  if (!species) {
    return { error: 'Animal species is required.' };
  }
  if (!location || location.length < 3) {
    return { error: 'Location must be at least 3 characters.' };
  }
  if (!eventDate || !DATE_REGEX.test(eventDate)) {
    return { error: 'Please provide a valid date (YYYY-MM-DD).' };
  }
  if (!description || description.length < 10) {
    return { error: 'Description must be at least 10 characters to help identify the pet.' };
  }

  const imageUrlInput = cleanOptional(body.image_url);
  if (imageUrlInput && !/^https?:\/\/.+/i.test(imageUrlInput)) {
    return { error: 'Image URL must start with http:// or https://.' };
  }

  return {
    data: {
      post_type: postType,
      title,
      pet_name: cleanOptional(body.pet_name),
      species,
      breed: cleanOptional(body.breed),
      color: cleanOptional(body.color),
      gender,
      age_estimate: cleanOptional(body.age_estimate),
      location,
      city: cleanOptional(body.city),
      event_date: eventDate,
      description,
      contact_phone: cleanOptional(body.contact_phone),
      reward: postType === 'lost' ? cleanOptional(body.reward) : null,
      image_url: imageUrlInput,
    },
  };
};

const getPosts = async (req, res, next) => {
  try {
    const { type, species, location, status, search, page, limit } = req.query;
    const result = await lostFoundModel.listPosts({
      type: typeof type === 'string' ? type.toLowerCase() : undefined,
      species: typeof species === 'string' ? species : undefined,
      location: typeof location === 'string' ? location : undefined,
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      search: typeof search === 'string' ? search : undefined,
      page,
      limit,
    });
    return sendSuccess(res, result, 'Lost & found reports fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getMyPosts = async (req, res, next) => {
  try {
    const { type, status, page, limit } = req.query;
    const result = await lostFoundModel.listPosts({
      type: typeof type === 'string' ? type.toLowerCase() : undefined,
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      userId: req.user.id,
      page,
      limit,
    });
    return sendSuccess(res, result, 'Your reports fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getPostById = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return sendError(res, 'Invalid report ID.', 400);
    }

    const post = await lostFoundModel.findPostById(postId);
    if (!post) {
      return sendError(res, 'Lost & found report not found.', 404);
    }

    return sendSuccess(res, { post }, 'Report fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const createPost = async (req, res, next) => {
  try {
    const { error, data } = validatePostPayload(req.body);
    if (error) {
      if (req.uploadedImage?.publicId) {
        await deleteImageAsset(req.uploadedImage.publicId);
      }
      return sendError(res, error, 400);
    }

    const imageUrl = req.uploadedImage?.imageUrl || data.image_url || null;
    const imagePublicId = req.uploadedImage?.publicId || null;

    const created = await lostFoundModel.createPost({
      ...data,
      user_id: req.user.id,
      contact_phone: data.contact_phone || req.user.phone || null,
      image_url: imageUrl,
      image_public_id: imagePublicId,
    });

    return sendSuccess(res, { post: created }, 'Lost & found report published successfully.', 201);
  } catch (error) {
    return next(error);
  }
};

const updatePost = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return sendError(res, 'Invalid report ID.', 400);
    }

    const existing = await lostFoundModel.findPostById(postId);
    if (!existing) {
      return sendError(res, 'Lost & found report not found.', 404);
    }

    const isOwner = existing.user_id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      if (req.uploadedImage?.publicId) {
        await deleteImageAsset(req.uploadedImage.publicId);
      }
      return sendError(res, 'You can only edit your own reports.', 403);
    }

    const { error, data } = validatePostPayload(req.body);
    if (error) {
      if (req.uploadedImage?.publicId) {
        await deleteImageAsset(req.uploadedImage.publicId);
      }
      return sendError(res, error, 400);
    }

    let nextImageUrl = existing.image_url;
    let nextPublicId = existing.image_public_id;
    const removeImage = req.body.remove_image === 'true' || req.body.remove_image === true;

    if (req.uploadedImage?.imageUrl) {
      if (existing.image_public_id) {
        await deleteImageAsset(existing.image_public_id);
      }
      nextImageUrl = req.uploadedImage.imageUrl;
      nextPublicId = req.uploadedImage.publicId;
    } else if (removeImage) {
      if (existing.image_public_id) {
        await deleteImageAsset(existing.image_public_id);
      }
      nextImageUrl = null;
      nextPublicId = null;
    } else if (data.image_url && data.image_url !== existing.image_url) {
      if (existing.image_public_id) {
        await deleteImageAsset(existing.image_public_id);
      }
      nextImageUrl = data.image_url;
      nextPublicId = null;
    }

    const updated = await lostFoundModel.updatePost(postId, {
      ...data,
      image_url: nextImageUrl,
      image_public_id: nextPublicId,
    });

    return sendSuccess(res, { post: updated }, 'Report updated successfully.');
  } catch (error) {
    return next(error);
  }
};

const updatePostStatus = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return sendError(res, 'Invalid report ID.', 400);
    }

    const existing = await lostFoundModel.findPostById(postId);
    if (!existing) {
      return sendError(res, 'Lost & found report not found.', 404);
    }

    if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 'You can only update status on your own reports.', 403);
    }

    const nextStatus =
      typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!ALLOWED_STATUSES.includes(nextStatus)) {
      return sendError(res, 'Status must be either "active" or "resolved".', 400);
    }

    const updated = await lostFoundModel.updatePostStatus(postId, nextStatus);
    return sendSuccess(res, { post: updated }, `Report marked as ${nextStatus}.`);
  } catch (error) {
    return next(error);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return sendError(res, 'Invalid report ID.', 400);
    }

    const existing = await lostFoundModel.findPostById(postId);
    if (!existing) {
      return sendError(res, 'Lost & found report not found.', 404);
    }

    if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 'You can only delete your own reports.', 403);
    }

    await lostFoundModel.deletePost(postId);
    if (existing.image_public_id) {
      await deleteImageAsset(existing.image_public_id);
    }

    return sendSuccess(res, null, 'Report deleted successfully.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getPosts,
  getMyPosts,
  getPostById,
  createPost,
  updatePost,
  updatePostStatus,
  deletePost,
};
