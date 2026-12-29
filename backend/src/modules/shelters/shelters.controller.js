const { sendSuccess, sendError } = require('../../utils/response');
const { deleteImageAsset } = require('../../config/cloudinary');
const sheltersModel = require('./shelters.model');

const ALLOWED_SHELTER_STATUS = ['active', 'full', 'inactive'];
const ALLOWED_GENDERS = ['male', 'female', 'unknown'];
const ALLOWED_HEALTH = ['healthy', 'under_treatment', 'recovering', 'critical'];
const ALLOWED_CARE = ['in_shelter', 'fostered', 'adopted', 'released'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const cleanOptional = (val) => {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed ? trimmed : null;
};

const parseBool = (val) => val === true || val === 'true' || val === 1 || val === '1';

// ============================================================
// Shelter Endpoints
// ============================================================
const getShelters = async (req, res, next) => {
  try {
    const { city, status, search } = req.query;
    const data = await sheltersModel.listShelters({
      city: typeof city === 'string' ? city : undefined,
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      search: typeof search === 'string' ? search : undefined,
    });
    return sendSuccess(res, data, 'Shelters fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getShelterById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return sendError(res, 'Invalid shelter ID.', 400);

    const shelter = await sheltersModel.findShelterById(id);
    if (!shelter) return sendError(res, 'Shelter not found.', 404);

    const animals = await sheltersModel.listShelterAnimals({ shelterId: id });
    return sendSuccess(res, { shelter, animals }, 'Shelter details fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const createShelter = async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const address = typeof req.body.address === 'string' ? req.body.address.trim() : '';
    const city = typeof req.body.city === 'string' ? req.body.city.trim() : '';
    const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
    const capacity = Number(req.body.capacity);
    const statusRaw =
      typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : 'active';

    if (name.length < 3) return sendError(res, 'Shelter name must be at least 3 characters.', 400);
    if (address.length < 4) return sendError(res, 'Shelter address is required.', 400);
    if (!city) return sendError(res, 'City is required.', 400);
    if (phone.length < 7) return sendError(res, 'A valid shelter phone number is required.', 400);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 5000) {
      return sendError(res, 'Capacity must be a whole number between 1 and 5000.', 400);
    }

    const shelter = await sheltersModel.createShelter({
      manager_id: req.user.id,
      name,
      address,
      city,
      phone,
      email: cleanOptional(req.body.email),
      capacity,
      description: cleanOptional(req.body.description),
      status: ALLOWED_SHELTER_STATUS.includes(statusRaw) ? statusRaw : 'active',
    });

    return sendSuccess(res, { shelter }, 'Shelter created successfully.', 201);
  } catch (error) {
    return next(error);
  }
};

const updateShelter = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return sendError(res, 'Invalid shelter ID.', 400);

    const existing = await sheltersModel.findShelterById(id);
    if (!existing) return sendError(res, 'Shelter not found.', 404);

    if (existing.manager_id !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 'You can only edit shelters that you manage.', 403);
    }

    const name = typeof req.body.name === 'string' ? req.body.name.trim() : existing.name;
    const address =
      typeof req.body.address === 'string' ? req.body.address.trim() : existing.address;
    const city = typeof req.body.city === 'string' ? req.body.city.trim() : existing.city;
    const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : existing.phone;
    const capacity =
      req.body.capacity !== undefined ? Number(req.body.capacity) : existing.capacity;
    const statusRaw =
      typeof req.body.status === 'string'
        ? req.body.status.trim().toLowerCase()
        : existing.status;

    if (name.length < 3) return sendError(res, 'Shelter name must be at least 3 characters.', 400);
    if (!Number.isInteger(capacity) || capacity < existing.current_occupancy) {
      return sendError(
        res,
        `Capacity cannot be lower than current occupancy (${existing.current_occupancy}).`,
        400
      );
    }

    const shelter = await sheltersModel.updateShelter(id, {
      name,
      address,
      city,
      phone,
      email:
        req.body.email !== undefined ? cleanOptional(req.body.email) : existing.email,
      capacity,
      description:
        req.body.description !== undefined
          ? cleanOptional(req.body.description)
          : existing.description,
      status: ALLOWED_SHELTER_STATUS.includes(statusRaw) ? statusRaw : existing.status,
    });

    return sendSuccess(res, { shelter }, 'Shelter updated successfully.');
  } catch (error) {
    return next(error);
  }
};

const deleteShelter = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return sendError(res, 'Invalid shelter ID.', 400);

    const existing = await sheltersModel.findShelterById(id);
    if (!existing) return sendError(res, 'Shelter not found.', 404);

    if (existing.manager_id !== req.user.id && req.user.role !== 'admin') {
      return sendError(res, 'You can only delete shelters that you manage.', 403);
    }

    await sheltersModel.deleteShelter(id);
    return sendSuccess(res, null, 'Shelter deleted successfully.');
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// Shelter Animals Endpoints
// ============================================================
const getShelterAnimalsDirectory = async (req, res, next) => {
  try {
    const { shelter_id, species, care_status, health_status, search } = req.query;
    const shelterId = shelter_id ? Number(shelter_id) : null;

    const animals = await sheltersModel.listShelterAnimals({
      shelterId: Number.isInteger(shelterId) && shelterId > 0 ? shelterId : null,
      species: typeof species === 'string' ? species : undefined,
      careStatus: typeof care_status === 'string' ? care_status.toLowerCase() : undefined,
      healthStatus: typeof health_status === 'string' ? health_status.toLowerCase() : undefined,
      search: typeof search === 'string' ? search : undefined,
    });

    return sendSuccess(res, { animals }, 'Sheltered animals fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const createShelterAnimal = async (req, res, next) => {
  try {
    const cleanup = async () => {
      if (req.uploadedImage?.publicId) await deleteImageAsset(req.uploadedImage.publicId);
    };

    const shelterId = Number(req.body.shelter_id);
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const species = typeof req.body.species === 'string' ? req.body.species.trim() : '';
    const intakeDate =
      typeof req.body.intake_date === 'string' && DATE_REGEX.test(req.body.intake_date.trim())
        ? req.body.intake_date.trim()
        : new Date().toISOString().split('T')[0];

    const genderRaw =
      typeof req.body.gender === 'string' ? req.body.gender.trim().toLowerCase() : 'unknown';
    const healthRaw =
      typeof req.body.health_status === 'string'
        ? req.body.health_status.trim().toLowerCase()
        : 'healthy';
    const careRaw =
      typeof req.body.care_status === 'string'
        ? req.body.care_status.trim().toLowerCase()
        : 'in_shelter';

    if (!Number.isInteger(shelterId) || shelterId <= 0) {
      await cleanup();
      return sendError(res, 'Please select a valid shelter.', 400);
    }
    if (name.length < 2) {
      await cleanup();
      return sendError(res, 'Animal name must be at least 2 characters.', 400);
    }
    if (!species) {
      await cleanup();
      return sendError(res, 'Animal species is required.', 400);
    }

    const shelter = await sheltersModel.findShelterById(shelterId);
    if (!shelter) {
      await cleanup();
      return sendError(res, 'Selected shelter not found.', 404);
    }

    const careStatus = ALLOWED_CARE.includes(careRaw) ? careRaw : 'in_shelter';
    if (careStatus === 'in_shelter' && shelter.current_occupancy >= shelter.capacity) {
      await cleanup();
      return sendError(
        res,
        `${shelter.name} is at full capacity (${shelter.capacity}/${shelter.capacity}). Increase capacity or choose another shelter.`,
        400
      );
    }

    const rescueId = req.body.rescue_report_id ? Number(req.body.rescue_report_id) : null;

    const animal = await sheltersModel.createShelterAnimal({
      shelter_id: shelterId,
      rescue_report_id: Number.isInteger(rescueId) && rescueId > 0 ? rescueId : null,
      recorded_by: req.user.id,
      name,
      species,
      breed: cleanOptional(req.body.breed),
      age_label: cleanOptional(req.body.age_label),
      gender: ALLOWED_GENDERS.includes(genderRaw) ? genderRaw : 'unknown',
      color: cleanOptional(req.body.color),
      intake_date: intakeDate,
      health_status: ALLOWED_HEALTH.includes(healthRaw) ? healthRaw : 'healthy',
      care_status: careStatus,
      kennel_code: cleanOptional(req.body.kennel_code),
      notes: cleanOptional(req.body.notes),
      image_url: req.uploadedImage?.imageUrl || cleanOptional(req.body.image_url),
      image_public_id: req.uploadedImage?.publicId || null,
    });

    return sendSuccess(res, { animal }, 'Animal recorded in shelter intake successfully.', 201);
  } catch (error) {
    return next(error);
  }
};

const updateShelterAnimal = async (req, res, next) => {
  try {
    const cleanup = async () => {
      if (req.uploadedImage?.publicId) await deleteImageAsset(req.uploadedImage.publicId);
    };

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      await cleanup();
      return sendError(res, 'Invalid shelter animal ID.', 400);
    }

    const existing = await sheltersModel.findShelterAnimalById(id);
    if (!existing) {
      await cleanup();
      return sendError(res, 'Sheltered animal record not found.', 404);
    }

    const targetShelterId = req.body.shelter_id ? Number(req.body.shelter_id) : existing.shelter_id;
    const nextCareRaw =
      typeof req.body.care_status === 'string'
        ? req.body.care_status.trim().toLowerCase()
        : existing.care_status;
    const nextCare = ALLOWED_CARE.includes(nextCareRaw) ? nextCareRaw : existing.care_status;

    const movingIntoOccupancy =
      nextCare === 'in_shelter' &&
      (existing.care_status !== 'in_shelter' || targetShelterId !== existing.shelter_id);

    if (movingIntoOccupancy) {
      const targetShelter = await sheltersModel.findShelterById(targetShelterId);
      if (!targetShelter) {
        await cleanup();
        return sendError(res, 'Target shelter not found.', 404);
      }
      if (targetShelter.current_occupancy >= targetShelter.capacity) {
        await cleanup();
        return sendError(
          res,
          `${targetShelter.name} is already at full capacity (${targetShelter.capacity}/${targetShelter.capacity}).`,
          400
        );
      }
    }

    let nextImageUrl = existing.image_url;
    let nextPublicId = existing.image_public_id;
    if (req.uploadedImage?.imageUrl) {
      if (existing.image_public_id) await deleteImageAsset(existing.image_public_id);
      nextImageUrl = req.uploadedImage.imageUrl;
      nextPublicId = req.uploadedImage.publicId;
    } else if (parseBool(req.body.remove_image)) {
      if (existing.image_public_id) await deleteImageAsset(existing.image_public_id);
      nextImageUrl = null;
      nextPublicId = null;
    }

    const genderRaw =
      typeof req.body.gender === 'string' ? req.body.gender.trim().toLowerCase() : existing.gender;
    const healthRaw =
      typeof req.body.health_status === 'string'
        ? req.body.health_status.trim().toLowerCase()
        : existing.health_status;
    const rescueId =
      req.body.rescue_report_id !== undefined
        ? Number(req.body.rescue_report_id) || null
        : existing.rescue_report_id;

    const animal = await sheltersModel.updateShelterAnimal(id, {
      shelter_id: targetShelterId,
      rescue_report_id: rescueId,
      name: typeof req.body.name === 'string' && req.body.name.trim() ? req.body.name.trim() : existing.name,
      species:
        typeof req.body.species === 'string' && req.body.species.trim()
          ? req.body.species.trim()
          : existing.species,
      breed: req.body.breed !== undefined ? cleanOptional(req.body.breed) : existing.breed,
      age_label:
        req.body.age_label !== undefined ? cleanOptional(req.body.age_label) : existing.age_label,
      gender: ALLOWED_GENDERS.includes(genderRaw) ? genderRaw : existing.gender,
      color: req.body.color !== undefined ? cleanOptional(req.body.color) : existing.color,
      intake_date:
        typeof req.body.intake_date === 'string' && DATE_REGEX.test(req.body.intake_date.trim())
          ? req.body.intake_date.trim()
          : existing.intake_date,
      health_status: ALLOWED_HEALTH.includes(healthRaw) ? healthRaw : existing.health_status,
      care_status: nextCare,
      kennel_code:
        req.body.kennel_code !== undefined
          ? cleanOptional(req.body.kennel_code)
          : existing.kennel_code,
      notes: req.body.notes !== undefined ? cleanOptional(req.body.notes) : existing.notes,
      image_url: nextImageUrl,
      image_public_id: nextPublicId,
    });

    return sendSuccess(res, { animal }, 'Sheltered animal record updated successfully.');
  } catch (error) {
    return next(error);
  }
};

const deleteShelterAnimal = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return sendError(res, 'Invalid shelter animal ID.', 400);

    const existing = await sheltersModel.findShelterAnimalById(id);
    if (!existing) return sendError(res, 'Sheltered animal record not found.', 404);

    await sheltersModel.deleteShelterAnimal(id);
    if (existing.image_public_id) await deleteImageAsset(existing.image_public_id);

    return sendSuccess(res, null, 'Sheltered animal record deleted.');
  } catch (error) {
    return next(error);
  }
};

const getLinkableRescues = async (req, res, next) => {
  try {
    const rescues = await sheltersModel.listLinkableRescues();
    return sendSuccess(res, { rescues }, 'Linkable rescue cases fetched.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getShelters,
  getShelterById,
  createShelter,
  updateShelter,
  deleteShelter,
  getShelterAnimalsDirectory,
  createShelterAnimal,
  updateShelterAnimal,
  deleteShelterAnimal,
  getLinkableRescues,
};
