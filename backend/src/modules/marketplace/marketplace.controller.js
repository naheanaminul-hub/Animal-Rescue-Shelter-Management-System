const jwt = require('jsonwebtoken');
const { sendSuccess, sendError } = require('../../utils/response');
const { deleteImageAsset } = require('../../config/cloudinary');
const marketplaceModel = require('./marketplace.model');

const ALLOWED_CATEGORIES = ['pet', 'food', 'accessories', 'medicine', 'other'];
const ALLOWED_GENDERS = ['male', 'female', 'unknown'];
const ALLOWED_STATUSES = ['active', 'sold', 'inactive'];

const cleanOptional = (val) => {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed ? trimmed : null;
};

const parseBool = (val) => {
  return val === true || val === 'true' || val === 1 || val === '1';
};

const tryDecodeOptionalUser = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
  } catch {
    return null;
  }
};

const validateListingPayload = (body) => {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const categoryRaw =
    typeof body.category === 'string' ? body.category.trim().toLowerCase() : 'pet';
  const species = typeof body.species === 'string' ? body.species.trim() : '';
  const location = typeof body.location === 'string' ? body.location.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const genderRaw = typeof body.gender === 'string' ? body.gender.trim().toLowerCase() : 'unknown';
  const statusRaw = typeof body.status === 'string' ? body.status.trim().toLowerCase() : 'active';

  if (!title || title.length < 4) {
    return { error: 'Listing title must be at least 4 characters.' };
  }
  if (!ALLOWED_CATEGORIES.includes(categoryRaw)) {
    return { error: 'Invalid marketplace category.' };
  }
  if (!species) {
    return { error: 'Species is required.' };
  }
  if (!location || location.length < 3) {
    return { error: 'Location must be at least 3 characters.' };
  }
  if (!description || description.length < 12) {
    return { error: 'Description must be at least 12 characters.' };
  }

  const priceNum =
    body.price !== undefined && body.price !== '' ? Number(body.price) : NaN;
  if (Number.isNaN(priceNum) || priceNum < 0) {
    return { error: 'Price must be a valid number greater than or equal to 0.' };
  }

  const imageUrlInput = cleanOptional(body.image_url);
  if (imageUrlInput && !/^https?:\/\/.+/i.test(imageUrlInput)) {
    return { error: 'Image URL must start with http:// or https://.' };
  }

  return {
    data: {
      title,
      category: categoryRaw,
      species,
      breed: cleanOptional(body.breed),
      age_label: cleanOptional(body.age_label),
      gender: ALLOWED_GENDERS.includes(genderRaw) ? genderRaw : 'unknown',
      vaccinated: parseBool(body.vaccinated),
      price: Number(priceNum.toFixed(2)),
      negotiable: parseBool(body.negotiable),
      location,
      city: cleanOptional(body.city),
      contact_phone: cleanOptional(body.contact_phone),
      description,
      image_url: imageUrlInput,
      status: ALLOWED_STATUSES.includes(statusRaw) ? statusRaw : 'active',
    },
  };
};

const getListings = async (req, res, next) => {
  try {
    const {
      search,
      category,
      species,
      minPrice,
      maxPrice,
      location,
      status,
      sort,
      page,
      limit,
    } = req.query;

    const optionalUser = tryDecodeOptionalUser(req);
    const isAdmin = optionalUser?.role === 'admin';

    const result = await marketplaceModel.listListings({
      search: typeof search === 'string' ? search : undefined,
      category: typeof category === 'string' ? category.toLowerCase() : undefined,
      species: typeof species === 'string' ? species : undefined,
      minPrice,
      maxPrice,
      location: typeof location === 'string' ? location : undefined,
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      sort: typeof sort === 'string' ? sort : 'newest',
      includeInactive: isAdmin && req.query.includeInactive === 'true',
      page,
      limit,
    });

    return sendSuccess(res, result, 'Marketplace listings fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getMyListings = async (req, res, next) => {
  try {
    const { search, category, species, status, sort, page, limit } = req.query;
    const isAdminAll = req.user.role === 'admin' && req.query.all === 'true';

    const result = await marketplaceModel.listListings({
      search: typeof search === 'string' ? search : undefined,
      category: typeof category === 'string' ? category.toLowerCase() : undefined,
      species: typeof species === 'string' ? species : undefined,
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      sort: typeof sort === 'string' ? sort : 'newest',
      sellerId: isAdminAll ? null : req.user.id,
      includeInactive: true,
      page,
      limit: limit || 12,
    });

    return sendSuccess(res, result, 'Seller listings fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getListingById = async (req, res, next) => {
  try {
    const listingId = Number(req.params.id);
    if (!Number.isInteger(listingId) || listingId <= 0) {
      return sendError(res, 'Invalid listing ID.', 400);
    }

    const listing = await marketplaceModel.findListingById(listingId);
    if (!listing) {
      return sendError(res, 'Marketplace listing not found.', 404);
    }

    if (listing.status === 'inactive') {
      const viewer = tryDecodeOptionalUser(req);
      const canSeeInactive =
        viewer && (viewer.id === listing.seller_id || viewer.role === 'admin');
      if (!canSeeInactive) {
        return sendError(res, 'This marketplace listing is currently unavailable.', 404);
      }
    }

    return sendSuccess(res, { listing }, 'Listing fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const createListing = async (req, res, next) => {
  try {
    const { error, data } = validateListingPayload(req.body);
    if (error) {
      if (req.uploadedImage?.publicId) {
        await deleteImageAsset(req.uploadedImage.publicId);
      }
      return sendError(res, error, 400);
    }

    const created = await marketplaceModel.createListing({
      ...data,
      seller_id: req.user.id,
      contact_phone: data.contact_phone || req.user.phone || null,
      image_url: req.uploadedImage?.imageUrl || data.image_url || null,
      image_public_id: req.uploadedImage?.publicId || null,
    });

    return sendSuccess(res, { listing: created }, 'Listing published to Pet Marketplace!', 201);
  } catch (error) {
    return next(error);
  }
};

const updateListing = async (req, res, next) => {
  try {
    const listingId = Number(req.params.id);
    if (!Number.isInteger(listingId) || listingId <= 0) {
      if (req.uploadedImage?.publicId) await deleteImageAsset(req.uploadedImage.publicId);
      return sendError(res, 'Invalid listing ID.', 400);
    }

    const existing = await marketplaceModel.findListingById(listingId);
    if (!existing) {
      if (req.uploadedImage?.publicId) await deleteImageAsset(req.uploadedImage.publicId);
      return sendError(res, 'Marketplace listing not found.', 404);
    }

    if (existing.seller_id !== req.user.id && req.user.role !== 'admin') {
      if (req.uploadedImage?.publicId) await deleteImageAsset(req.uploadedImage.publicId);
      return sendError(res, 'You can only edit your own marketplace listings.', 403);
    }

    const { error, data } = validateListingPayload(req.body);
    if (error) {
      if (req.uploadedImage?.publicId) await deleteImageAsset(req.uploadedImage.publicId);
      return sendError(res, error, 400);
    }

    let nextImageUrl = existing.image_url;
    let nextPublicId = existing.image_public_id;
    const removeImage = parseBool(req.body.remove_image);

    if (req.uploadedImage?.imageUrl) {
      if (existing.image_public_id) await deleteImageAsset(existing.image_public_id);
      nextImageUrl = req.uploadedImage.imageUrl;
      nextPublicId = req.uploadedImage.publicId;
    } else if (removeImage) {
      if (existing.image_public_id) await deleteImageAsset(existing.image_public_id);
      nextImageUrl = null;
      nextPublicId = null;
    } else if (data.image_url && data.image_url !== existing.image_url) {
      if (existing.image_public_id) await deleteImageAsset(existing.image_public_id);
      nextImageUrl = data.image_url;
      nextPublicId = null;
    }

    const updated = await marketplaceModel.updateListing(listingId, {
      ...data,
      status: bodyHasValidStatus(req.body.status) ? data.status : existing.status,
      image_url: nextImageUrl,
      image_public_id: nextPublicId,
    });

    return sendSuccess(res, { listing: updated }, 'Marketplace listing updated successfully.');
  } catch (error) {
    return next(error);
  }
};

const bodyHasValidStatus = (status) => {
  return typeof status === 'string' && ALLOWED_STATUSES.includes(status.trim().toLowerCase());
};

const updateListingStatus = async (req, res, next) => {
  try {
    const listingId = Number(req.params.id);
    if (!Number.isInteger(listingId) || listingId <= 0) {
      return sendError(res, 'Invalid listing ID.', 400);
    }

    const existing = await marketplaceModel.findListingById(listingId);
    if (!existing) {
      return sendError(res, 'Marketplace listing not found.', 404);
    }

    if (existing.seller_id !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 'You can only change status on your own listings.', 403);
    }

    const nextStatus =
      typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!ALLOWED_STATUSES.includes(nextStatus)) {
      return sendError(res, 'Status must be "active", "sold", or "inactive".', 400);
    }

    const updated = await marketplaceModel.updateListingStatus(listingId, nextStatus);
    return sendSuccess(res, { listing: updated }, `Listing marked as ${nextStatus}.`);
  } catch (error) {
    return next(error);
  }
};

const deleteListing = async (req, res, next) => {
  try {
    const listingId = Number(req.params.id);
    if (!Number.isInteger(listingId) || listingId <= 0) {
      return sendError(res, 'Invalid listing ID.', 400);
    }

    const existing = await marketplaceModel.findListingById(listingId);
    if (!existing) {
      return sendError(res, 'Marketplace listing not found.', 404);
    }

    if (existing.seller_id !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 'You can only delete your own listings.', 403);
    }

    await marketplaceModel.deleteListing(listingId);
    if (existing.image_public_id) {
      await deleteImageAsset(existing.image_public_id);
    }

    return sendSuccess(res, null, 'Marketplace listing deleted successfully.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getListings,
  getMyListings,
  getListingById,
  createListing,
  updateListing,
  updateListingStatus,
  deleteListing,
};
