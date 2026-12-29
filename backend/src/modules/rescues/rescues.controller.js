const { sendSuccess, sendError } = require('../../utils/response');
const { deleteImageAsset } = require('../../config/cloudinary');
const rescuesModel = require('./rescues.model');

const ALLOWED_SEVERITIES = ['low', 'medium', 'high', 'critical'];
const ALLOWED_STATUSES = ['reported', 'dispatched', 'rescued', 'closed'];
const RESPONDER_ROLES = ['volunteer', 'shelter_staff', 'admin'];
const DISPATCH_MANAGER_ROLES = ['shelter_staff', 'admin'];

const cleanOptional = (val) => {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed ? trimmed : null;
};

const submitRescue = async (req, res, next) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const animalType =
      typeof req.body.animal_type === 'string' ? req.body.animal_type.trim() : '';
    const animalCount = Number(req.body.animal_count || 1);
    const severityRaw =
      typeof req.body.severity === 'string' ? req.body.severity.trim().toLowerCase() : 'medium';
    const location = typeof req.body.location === 'string' ? req.body.location.trim() : '';
    const contactPhone = cleanOptional(req.body.contact_phone) || req.user.phone || '';
    const description =
      typeof req.body.description === 'string' ? req.body.description.trim() : '';

    const cleanup = async () => {
      if (req.uploadedImage?.publicId) {
        await deleteImageAsset(req.uploadedImage.publicId);
      }
    };

    if (title.length < 4) {
      await cleanup();
      return sendError(res, 'Rescue title must be at least 4 characters.', 400);
    }
    if (!animalType) {
      await cleanup();
      return sendError(res, 'Animal type is required.', 400);
    }
    if (!Number.isInteger(animalCount) || animalCount < 1 || animalCount > 50) {
      await cleanup();
      return sendError(res, 'Animal count must be between 1 and 50.', 400);
    }
    if (!ALLOWED_SEVERITIES.includes(severityRaw)) {
      await cleanup();
      return sendError(res, 'Severity must be low, medium, high, or critical.', 400);
    }
    if (location.length < 3) {
      await cleanup();
      return sendError(res, 'Location must be at least 3 characters.', 400);
    }
    if (!contactPhone || contactPhone.length < 7) {
      await cleanup();
      return sendError(res, 'A valid contact phone number is required for rescue coordination.', 400);
    }
    if (description.length < 12) {
      await cleanup();
      return sendError(
        res,
        'Please describe the animal condition and exact surroundings (at least 12 characters).',
        400
      );
    }

    const imageUrlInput = cleanOptional(req.body.image_url);
    if (imageUrlInput && !/^https?:\/\/.+/i.test(imageUrlInput)) {
      await cleanup();
      return sendError(res, 'Image URL must start with http:// or https://.', 400);
    }

    const created = await rescuesModel.createRescue({
      reporter_id: req.user.id,
      title,
      animal_type: animalType,
      animal_count: animalCount,
      condition_summary: cleanOptional(req.body.condition_summary),
      severity: severityRaw,
      location,
      city: cleanOptional(req.body.city),
      landmark: cleanOptional(req.body.landmark),
      contact_phone: contactPhone,
      description,
      image_url: req.uploadedImage?.imageUrl || imageUrlInput || null,
      image_public_id: req.uploadedImage?.publicId || null,
    });

    return sendSuccess(
      res,
      { rescue: created },
      'Emergency rescue report submitted! Nearby responders have been alerted.',
      201
    );
  } catch (error) {
    return next(error);
  }
};

const getRescueBoard = async (req, res, next) => {
  try {
    const { status, severity, animal_type, search, assigned_to_me, unassigned_only, page, limit } =
      req.query;

    const result = await rescuesModel.listRescues({
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      severity: typeof severity === 'string' ? severity.toLowerCase() : undefined,
      animalType: typeof animal_type === 'string' ? animal_type : undefined,
      search: typeof search === 'string' ? search : undefined,
      assignedVolunteerId: assigned_to_me === 'true' ? req.user.id : null,
      unassignedOnly: unassigned_only === 'true',
      page,
      limit,
    });

    return sendSuccess(res, result, 'Rescue operations board fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getMyRescues = async (req, res, next) => {
  try {
    const { status, page, limit } = req.query;
    const result = await rescuesModel.listRescues({
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      reporterId: req.user.id,
      page,
      limit,
    });

    return sendSuccess(res, result, 'Your rescue reports fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getRescueById = async (req, res, next) => {
  try {
    const rescueId = Number(req.params.id);
    if (!Number.isInteger(rescueId) || rescueId <= 0) {
      return sendError(res, 'Invalid rescue report ID.', 400);
    }

    const rescue = await rescuesModel.findRescueById(rescueId);
    if (!rescue) {
      return sendError(res, 'Rescue report not found.', 404);
    }

    const isReporter = rescue.reporter_id === req.user.id;
    const isResponder = RESPONDER_ROLES.includes(req.user.role);
    if (!isReporter && !isResponder) {
      return sendError(res, 'You do not have permission to view this rescue report.', 403);
    }

    return sendSuccess(res, { rescue }, 'Rescue report fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const assignRescue = async (req, res, next) => {
  try {
    const rescueId = Number(req.params.id);
    if (!Number.isInteger(rescueId) || rescueId <= 0) {
      return sendError(res, 'Invalid rescue report ID.', 400);
    }

    const isManager = DISPATCH_MANAGER_ROLES.includes(req.user.role);
    let targetVolunteerId = req.user.id;

    if (req.body.volunteer_id !== undefined && req.body.volunteer_id !== '') {
      const requestedId = Number(req.body.volunteer_id);
      if (!Number.isInteger(requestedId) || requestedId <= 0) {
        return sendError(res, 'Invalid responder ID.', 400);
      }
      if (requestedId !== req.user.id && !isManager) {
        return sendError(
          res,
          'Only shelter staff or administrators can assign cases to another responder.',
          403
        );
      }
      const responder = await rescuesModel.findResponderById(requestedId);
      if (!responder) {
        return sendError(res, 'Selected responder was not found or is not an active rescuer.', 404);
      }
      targetVolunteerId = requestedId;
    }

    const result = await rescuesModel.assignRescue(rescueId, targetVolunteerId, {
      allowReassign: isManager,
    });

    if (result.error) {
      return sendError(res, result.error, result.statusCode || 400);
    }

    return sendSuccess(
      res,
      { rescue: result.rescue },
      'Rescue case assigned and marked as dispatched!'
    );
  } catch (error) {
    return next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const rescueId = Number(req.params.id);
    if (!Number.isInteger(rescueId) || rescueId <= 0) {
      return sendError(res, 'Invalid rescue report ID.', 400);
    }

    const existing = await rescuesModel.findRescueById(rescueId);
    if (!existing) {
      return sendError(res, 'Rescue report not found.', 404);
    }

    const isManager = DISPATCH_MANAGER_ROLES.includes(req.user.role);
    const isAssignedVolunteer = existing.assigned_volunteer_id === req.user.id;
    const isUnassignedAndVolunteer =
      !existing.assigned_volunteer_id && req.user.role === 'volunteer';

    if (!isManager && !isAssignedVolunteer && !isUnassignedAndVolunteer) {
      return sendError(
        res,
        'Only the assigned responder, shelter staff, or an administrator can update this rescue status.',
        403
      );
    }

    const nextStatus =
      typeof req.body.status === 'string' ? req.body.status.trim().toLowerCase() : '';
    if (!ALLOWED_STATUSES.includes(nextStatus)) {
      return sendError(
        res,
        'Status must be "reported", "dispatched", "rescued", or "closed".',
        400
      );
    }

    const resolutionNotes =
      req.body.resolution_notes !== undefined ? cleanOptional(req.body.resolution_notes) : null;

    const updated = await rescuesModel.updateRescueStatus(rescueId, {
      status: nextStatus,
      resolutionNotes,
      actorId: req.user.id,
    });

    return sendSuccess(res, { rescue: updated }, `Rescue case updated to ${nextStatus}.`);
  } catch (error) {
    return next(error);
  }
};

const deleteRescue = async (req, res, next) => {
  try {
    const rescueId = Number(req.params.id);
    if (!Number.isInteger(rescueId) || rescueId <= 0) {
      return sendError(res, 'Invalid rescue report ID.', 400);
    }

    const existing = await rescuesModel.findRescueById(rescueId);
    if (!existing) {
      return sendError(res, 'Rescue report not found.', 404);
    }

    const isAdmin = req.user.role === 'admin';
    const isReporter = existing.reporter_id === req.user.id;

    if (!isAdmin && !isReporter) {
      return sendError(res, 'You do not have permission to delete this rescue report.', 403);
    }

    if (isReporter && !isAdmin && existing.status !== 'reported') {
      return sendError(
        res,
        'Once a rescue team has been dispatched, only an administrator can remove the case.',
        400
      );
    }

    await rescuesModel.deleteRescue(rescueId);
    if (existing.image_public_id) {
      await deleteImageAsset(existing.image_public_id);
    }

    return sendSuccess(res, null, 'Rescue report removed successfully.');
  } catch (error) {
    return next(error);
  }
};

const getResponders = async (req, res, next) => {
  try {
    const responders = await rescuesModel.listResponders();
    return sendSuccess(res, { responders }, 'Active responders fetched.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  submitRescue,
  getRescueBoard,
  getMyRescues,
  getRescueById,
  assignRescue,
  updateStatus,
  deleteRescue,
  getResponders,
};
