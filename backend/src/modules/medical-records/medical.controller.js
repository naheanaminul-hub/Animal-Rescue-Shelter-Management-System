const { sendSuccess, sendError } = require('../../utils/response');
const sheltersModel = require('../shelters/shelters.model');
const medicalModel = require('./medical.model');

const ALLOWED_TYPES = ['vaccination', 'treatment', 'checkup', 'surgery', 'deworming'];
const ALLOWED_STATUSES = ['completed', 'scheduled', 'ongoing'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const cleanOptional = (val) => {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed ? trimmed : null;
};

const validateRecordPayload = (body) => {
  const animalId = Number(body.animal_id);
  const recordTypeRaw =
    typeof body.record_type === 'string' ? body.record_type.trim().toLowerCase() : 'vaccination';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const vetName = typeof body.vet_name === 'string' ? body.vet_name.trim() : '';
  const treatmentDate =
    typeof body.treatment_date === 'string' ? body.treatment_date.trim() : '';
  const nextDueRaw = cleanOptional(body.next_due_date);
  const statusRaw =
    typeof body.status === 'string' ? body.status.trim().toLowerCase() : 'completed';

  if (!Number.isInteger(animalId) || animalId <= 0) {
    return { error: 'Please select a valid sheltered animal.' };
  }
  if (!ALLOWED_TYPES.includes(recordTypeRaw)) {
    return { error: 'Invalid medical record type.' };
  }
  if (title.length < 3) {
    return { error: 'Record title must be at least 3 characters.' };
  }
  if (vetName.length < 2) {
    return { error: 'Veterinarian name is required.' };
  }
  if (!DATE_REGEX.test(treatmentDate)) {
    return { error: 'Please provide a valid treatment date (YYYY-MM-DD).' };
  }
  if (nextDueRaw && !DATE_REGEX.test(nextDueRaw)) {
    return { error: 'Next due date must be in YYYY-MM-DD format.' };
  }

  const costNum = body.cost !== undefined && body.cost !== '' ? Number(body.cost) : 0;
  if (Number.isNaN(costNum) || costNum < 0) {
    return { error: 'Cost must be a non-negative number.' };
  }

  return {
    data: {
      animal_id: animalId,
      record_type: recordTypeRaw,
      title,
      vet_name: vetName,
      clinic_name: cleanOptional(body.clinic_name),
      treatment_date: treatmentDate,
      next_due_date: nextDueRaw,
      medication: cleanOptional(body.medication),
      cost: Number(costNum.toFixed(2)),
      notes: cleanOptional(body.notes),
      status: ALLOWED_STATUSES.includes(statusRaw) ? statusRaw : 'completed',
    },
  };
};

const getRecords = async (req, res, next) => {
  try {
    const { animal_id, shelter_id, record_type, status, search } = req.query;
    const animalId = animal_id ? Number(animal_id) : null;
    const shelterId = shelter_id ? Number(shelter_id) : null;

    const data = await medicalModel.listRecords({
      animalId: Number.isInteger(animalId) && animalId > 0 ? animalId : null,
      shelterId: Number.isInteger(shelterId) && shelterId > 0 ? shelterId : null,
      recordType: typeof record_type === 'string' ? record_type.toLowerCase() : undefined,
      status: typeof status === 'string' ? status.toLowerCase() : undefined,
      search: typeof search === 'string' ? search : undefined,
    });

    return sendSuccess(res, data, 'Medical records fetched successfully.');
  } catch (error) {
    return next(error);
  }
};

const getReminders = async (req, res, next) => {
  try {
    const daysAhead = req.query.days ? Number(req.query.days) : 30;
    const reminders = await medicalModel.getUpcomingReminders({ daysAhead });
    return sendSuccess(res, { reminders }, 'Upcoming vaccination & medical reminders fetched.');
  } catch (error) {
    return next(error);
  }
};

const createRecord = async (req, res, next) => {
  try {
    const { error, data } = validateRecordPayload(req.body);
    if (error) return sendError(res, error, 400);

    const animal = await sheltersModel.findShelterAnimalById(data.animal_id);
    if (!animal) return sendError(res, 'Selected sheltered animal not found.', 404);

    const record = await medicalModel.createRecord({
      ...data,
      recorded_by: req.user.id,
    });

    return sendSuccess(res, { record }, 'Medical record saved successfully.', 201);
  } catch (error) {
    return next(error);
  }
};

const updateRecord = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return sendError(res, 'Invalid medical record ID.', 400);

    const existing = await medicalModel.findRecordById(id);
    if (!existing) return sendError(res, 'Medical record not found.', 404);

    const { error, data } = validateRecordPayload({ ...existing, ...req.body });
    if (error) return sendError(res, error, 400);

    const updated = await medicalModel.updateRecord(id, data);
    return sendSuccess(res, { record: updated }, 'Medical record updated successfully.');
  } catch (error) {
    return next(error);
  }
};

const deleteRecord = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return sendError(res, 'Invalid medical record ID.', 400);

    const existing = await medicalModel.findRecordById(id);
    if (!existing) return sendError(res, 'Medical record not found.', 404);

    await medicalModel.deleteRecord(id);
    return sendSuccess(res, null, 'Medical record deleted.');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getRecords,
  getReminders,
  createRecord,
  updateRecord,
  deleteRecord,
};
