const { sendSuccess, sendError } = require('../../utils/response');
const { deleteImageAsset } = require('../../config/cloudinary');
const adoptionsModel = require('./adoptions.model');

const ALLOWED_AGE_GROUPS = ['baby', 'young', 'adult', 'senior'];
const ALLOWED_GENDERS = ['male', 'female', 'unknown'];
const ALLOWED_SIZES = ['small', 'medium', 'large'];
const ALLOWED_ANIMAL_STATUSES = ['available', 'pending', 'adopted'];
const ALLOWED_LIVING = ['apartment', 'house_with_yard', 'house_no_yard', 'other'];

const cleanOptional = (val) => {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed ? trimmed : null;
};

const parseBool = (val) => {
  return val === true || val === 'true' || val === 1 || val === '1';
};

const validateAnimalPayload = (body) => {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const species = typeof body.species === 'string' ? body.species.trim() : '';
  const location = typeof body.location === 'string' ? body.location.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';

  const ageGroupRaw = typeof body.age_group === 'string' ? body.age_group.trim().toLowerCase() : 'young';
  const genderRaw = typeof body.gender === 'string' ? body.gender.trim().toLowerCase() : 'unknown';
  const sizeRaw = typeof body.size === 'string' ? body.size.trim().toLowerCase() : 'medium';
  const statusRaw = typeof body.status === 'string' ? body.status.trim().toLowerCase() : 'available';

  if (!name || name.length < 2) {
    return { error: 'Animal name must be at least 2 characters.' };
  }
  if (!species) {
    return { error: 'Animal species is required.' };
  }
  if (!location || location.length < 3) {
    return { error: 'Location must be at least 3 characters.' };
  }
  if (!description || description.length < 15) {
    return { error: 'Description must be at least 15 characters.' };
  }

  const feeNum = body.adoption_fee !== undefined && body.adoption_fee !== '' ? Number(body.adoption_fee) : 0;
  if (Number.isNaN(feeNum) || feeNum < 0) {
    return { error: 'Adoption fee must be a valid non-negative number.' };
  }

  const imageUrlInput = cleanOptional(body.image_url);
  if (imageUrlInput && !/^https?:\/\/.+/i.test(imageUrlInput)) {
    return { error: 'Image URL must start with http:// or https://.' };
  }

  return {
    data: {
      name,
      species,
      breed: cleanOptional(body.breed),
      age_group: ALLOWED_AGE_GROUPS.includes(ageGroupRaw) ? ageGroupRaw : 'young',
      age_label: cleanOptional(body.age_label),
      gender: ALLOWED_GENDERS.includes(genderRaw) ? genderRaw : 'unknown',
      size: ALLOWED_SIZES.includes(sizeRaw) ? sizeRaw : 'medium',
      color: cleanOptional(body.color),
      location,
      city: cleanOptional(body.city),
      shelter_name: cleanOptional(body.shelter_name),
      vaccinated: parseBool(body.vaccinated),
      neutered: parseBool(body.neutered),
      health_status: cleanOptional(body.health_status) || 'Healthy',
      temperament: cleanOptional(body.temperament),
      adoption_fee: Number(feeNum.toFixed(2)),
      description,
      image_url: imageUrlInput,
      status: ALLOWED_ANIMAL_STATUSES.includes(statusRaw) ? statusRaw : 'available',
    },
  };
};

// ============================================================
// Animals Endpoints
// ============================================================
const getAnimals = async (req, res, next) => {
  try {
    const { species, breed, age_group, gender, status, vaccinated, search, page, limit } =
      req.query;
    const result = await adoptionsModel.listAnimals({
      species: typeof species === 'string' ? species : undefined,
      breed: typeof breed === 'string' ? breed : undefined,
      ageGroup: typeof age_group === 'string' ? age_group.toLowerCase() : undefined,
      gender: typeof gender === 'string' ? gender.toLowerCase() : undefined,
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      vaccinated,
      search: typeof search === 'string' ? search : undefined,
      page,
      limit,
    });
    return sendSuccess(res, result, 'Adoptable animals fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getManagedAnimals = async (req, res, next) => {
  try {
    const { status, search, page, limit } = req.query;
    const result = await adoptionsModel.listAnimals({
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      search: typeof search === 'string' ? search : undefined,
      postedBy: req.user.role === 'admin' ? undefined : req.user.id,
      page,
      limit: limit || 24,
    });
    return sendSuccess(res, result, 'Managed adoption listings fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getAnimalById = async (req, res, next) => {
  try {
    const animalId = Number(req.params.id);
    if (!Number.isInteger(animalId) || animalId <= 0) {
      return sendError(res, 'Invalid animal ID.', 400);
    }

    const animal = await adoptionsModel.findAnimalById(animalId);
    if (!animal) {
      return sendError(res, 'Adoptable animal listing not found.', 404);
    }

    return sendSuccess(res, { animal }, 'Animal profile fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const createAnimal = async (req, res, next) => {
  try {
    const { error, data } = validateAnimalPayload(req.body);
    if (error) {
      if (req.uploadedImage?.publicId) {
        await deleteImageAsset(req.uploadedImage.publicId);
      }
      return sendError(res, error, 400);
    }

    const animal = await adoptionsModel.createAnimal({
      ...data,
      posted_by: req.user.id,
      image_url: req.uploadedImage?.imageUrl || data.image_url || null,
      image_public_id: req.uploadedImage?.publicId || null,
    });

    return sendSuccess(res, { animal }, 'Adoption listing created successfully.', 201);
  } catch (error) {
    return next(error);
  }
};

const updateAnimal = async (req, res, next) => {
  try {
    const animalId = Number(req.params.id);
    if (!Number.isInteger(animalId) || animalId <= 0) {
      if (req.uploadedImage?.publicId) await deleteImageAsset(req.uploadedImage.publicId);
      return sendError(res, 'Invalid animal ID.', 400);
    }

    const existing = await adoptionsModel.findAnimalById(animalId);
    if (!existing) {
      if (req.uploadedImage?.publicId) await deleteImageAsset(req.uploadedImage.publicId);
      return sendError(res, 'Adoptable animal listing not found.', 404);
    }

    if (existing.posted_by !== req.user.id && req.user.role !== 'admin') {
      if (req.uploadedImage?.publicId) await deleteImageAsset(req.uploadedImage.publicId);
      return sendError(res, 'You can only edit your own adoption listings.', 403);
    }

    const { error, data } = validateAnimalPayload(req.body);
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

    const updated = await adoptionsModel.updateAnimal(animalId, {
      ...data,
      image_url: nextImageUrl,
      image_public_id: nextPublicId,
    });

    return sendSuccess(res, { animal: updated }, 'Adoption listing updated successfully.');
  } catch (error) {
    return next(error);
  }
};

const deleteAnimal = async (req, res, next) => {
  try {
    const animalId = Number(req.params.id);
    if (!Number.isInteger(animalId) || animalId <= 0) {
      return sendError(res, 'Invalid animal ID.', 400);
    }

    const existing = await adoptionsModel.findAnimalById(animalId);
    if (!existing) {
      return sendError(res, 'Adoptable animal listing not found.', 404);
    }

    if (existing.posted_by !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 'You can only delete your own adoption listings.', 403);
    }

    await adoptionsModel.deleteAnimal(animalId);
    if (existing.image_public_id) {
      await deleteImageAsset(existing.image_public_id);
    }

    return sendSuccess(res, null, 'Adoption listing deleted successfully.');
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// Adoption Requests Endpoints
// ============================================================
const submitRequest = async (req, res, next) => {
  try {
    const animalId = Number(req.body.animal_id);
    const applicantPhone = cleanOptional(req.body.applicant_phone) || req.user.phone || '';
    const applicantAddress = cleanOptional(req.body.applicant_address) || req.user.address || '';
    const livingRaw =
      typeof req.body.living_situation === 'string'
        ? req.body.living_situation.trim().toLowerCase()
        : 'apartment';
    const livingSituation = ALLOWED_LIVING.includes(livingRaw) ? livingRaw : 'apartment';
    const hasOtherPets = parseBool(req.body.has_other_pets);
    const experienceNotes = cleanOptional(req.body.experience_notes);
    const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';

    if (!Number.isInteger(animalId) || animalId <= 0) {
      return sendError(res, 'A valid animal ID is required.', 400);
    }
    if (!applicantPhone || applicantPhone.length < 7) {
      return sendError(res, 'Please provide a valid contact phone number.', 400);
    }
    if (!applicantAddress || applicantAddress.length < 5) {
      return sendError(res, 'Please provide your residential address.', 400);
    }
    if (reason.length < 15) {
      return sendError(
        res,
        'Please share why you would like to adopt this animal (at least 15 characters).',
        400
      );
    }

    const animal = await adoptionsModel.findAnimalById(animalId);
    if (!animal) {
      return sendError(res, 'Animal listing not found.', 404);
    }
    if (animal.status !== 'available') {
      return sendError(
        res,
        `This animal is currently ${animal.status} and not accepting new adoption applications.`,
        400
      );
    }
    if (animal.posted_by === req.user.id) {
      return sendError(res, 'You cannot submit an adoption request for your own listing.', 400);
    }

    const existingActive = await adoptionsModel.findActiveUserRequestForAnimal(
      animalId,
      req.user.id
    );
    if (existingActive) {
      return sendError(
        res,
        `You already have a ${existingActive.status} adoption request for this animal.`,
        409
      );
    }

    const created = await adoptionsModel.createAdoptionRequest({
      animal_id: animalId,
      applicant_id: req.user.id,
      applicant_phone: applicantPhone,
      applicant_address: applicantAddress,
      living_situation: livingSituation,
      has_other_pets: hasOtherPets,
      experience_notes: experienceNotes,
      reason,
    });

    return sendSuccess(
      res,
      { request: created },
      'Adoption request submitted successfully! The shelter will review your application.',
      201
    );
  } catch (error) {
    return next(error);
  }
};

const getMyRequestForAnimal = async (req, res, next) => {
  try {
    const animalId = Number(req.params.id);
    if (!Number.isInteger(animalId) || animalId <= 0) {
      return sendError(res, 'Invalid animal ID.', 400);
    }
    const request = await adoptionsModel.findLatestUserRequestForAnimal(animalId, req.user.id);
    return sendSuccess(res, { request }, 'User request status fetched.');
  } catch (error) {
    return next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status.toLowerCase() : 'all';
    const result = await adoptionsModel.listMyRequests({
      applicantId: req.user.id,
      status,
    });
    return sendSuccess(res, result, 'Your adoption requests fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getManageRequests = async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status.toLowerCase() : 'all';
    const animalId = req.query.animal_id ? Number(req.query.animal_id) : null;
    const result = await adoptionsModel.listManageRequests({
      userId: req.user.id,
      role: req.user.role,
      status,
      animalId: Number.isInteger(animalId) && animalId > 0 ? animalId : null,
    });
    return sendSuccess(res, result, 'Adoption applications fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return sendError(res, 'Invalid request ID.', 400);
    }

    const existing = await adoptionsModel.findRequestById(requestId);
    if (!existing) {
      return sendError(res, 'Adoption request not found.', 404);
    }

    if (existing.applicant_id !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 'You can only cancel your own adoption requests.', 403);
    }

    if (existing.status !== 'pending') {
      return sendError(
        res,
        `Only pending requests can be cancelled (current status: ${existing.status}).`,
        400
      );
    }

    const updated = await adoptionsModel.cancelRequest(requestId);
    return sendSuccess(res, { request: updated }, 'Adoption request cancelled.');
  } catch (error) {
    return next(error);
  }
};

const reviewRequest = async (req, res, next) => {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return sendError(res, 'Invalid request ID.', 400);
    }

    const existing = await adoptionsModel.findRequestById(requestId);
    if (!existing) {
      return sendError(res, 'Adoption request not found.', 404);
    }

    if (existing.animal_posted_by !== req.user.id && req.user.role !== 'admin') {
      return sendError(
        res,
        'Only the listing shelter staff or an administrator can review this application.',
        403
      );
    }

    const decision =
      typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!['approved', 'rejected'].includes(decision)) {
      return sendError(res, 'Review status must be either "approved" or "rejected".', 400);
    }

    const reviewerNotes = cleanOptional(req.body.reviewer_notes);
    const result = await adoptionsModel.reviewRequest(requestId, {
      status: decision,
      reviewerId: req.user.id,
      reviewerNotes,
    });

    if (result.error) {
      return sendError(res, result.error, result.statusCode || 400);
    }

    const msg =
      decision === 'approved'
        ? 'Adoption request approved! The animal has been marked as adopted.'
        : 'Adoption request rejected.';

    return sendSuccess(res, { request: result.request }, msg);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAnimals,
  getManagedAnimals,
  getAnimalById,
  createAnimal,
  updateAnimal,
  deleteAnimal,
  submitRequest,
  getMyRequestForAnimal,
  getMyRequests,
  getManageRequests,
  cancelRequest,
  reviewRequest,
};
