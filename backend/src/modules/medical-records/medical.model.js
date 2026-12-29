const { pool } = require('../../config/db');

const RECORD_SELECT = `
  SELECT
    mr.id,
    mr.animal_id,
    mr.recorded_by,
    mr.record_type,
    mr.title,
    mr.vet_name,
    mr.clinic_name,
    mr.treatment_date,
    mr.next_due_date,
    mr.medication,
    mr.cost,
    mr.notes,
    mr.status,
    mr.created_at,
    mr.updated_at,
    sa.name AS animal_name,
    sa.species AS animal_species,
    sa.breed AS animal_breed,
    sa.kennel_code,
    sa.care_status AS animal_care_status,
    sa.shelter_id,
    s.name AS shelter_name,
    u.name AS recorded_by_name
  FROM medical_records mr
  INNER JOIN shelter_animals sa ON mr.animal_id = sa.id
  INNER JOIN shelters s ON sa.shelter_id = s.id
  INNER JOIN users u ON mr.recorded_by = u.id
`;

const findRecordById = async (id) => {
  const [rows] = await pool.query(`${RECORD_SELECT} WHERE mr.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const listRecords = async ({ animalId, shelterId, recordType, status, search } = {}) => {
  const conditions = [];
  const params = [];

  if (animalId) {
    conditions.push('mr.animal_id = ?');
    params.push(animalId);
  }
  if (shelterId) {
    conditions.push('sa.shelter_id = ?');
    params.push(shelterId);
  }
  if (
    recordType &&
    ['vaccination', 'treatment', 'checkup', 'surgery', 'deworming'].includes(recordType)
  ) {
    conditions.push('mr.record_type = ?');
    params.push(recordType);
  }
  if (status && ['completed', 'scheduled', 'ongoing'].includes(status)) {
    conditions.push('mr.status = ?');
    params.push(status);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      '(mr.title LIKE ? OR mr.vet_name LIKE ? OR mr.clinic_name LIKE ? OR mr.medication LIKE ? OR sa.name LIKE ? OR s.name LIKE ?)'
    );
    params.push(term, term, term, term, term, term);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [records] = await pool.query(
    `${RECORD_SELECT}
     ${whereClause}
     ORDER BY mr.treatment_date DESC, mr.created_at DESC`,
    params
  );

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const plus30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [[stats]] = await pool.query(
    `SELECT
      COUNT(*) AS total_records,
      SUM(CASE WHEN record_type = 'vaccination' THEN 1 ELSE 0 END) AS vaccinations,
      SUM(CASE WHEN record_type IN ('treatment', 'surgery') THEN 1 ELSE 0 END) AS treatments,
      SUM(CASE WHEN next_due_date IS NOT NULL AND next_due_date < ? THEN 1 ELSE 0 END) AS overdue_count,
      SUM(CASE WHEN next_due_date IS NOT NULL AND next_due_date >= ? AND next_due_date <= ? THEN 1 ELSE 0 END) AS upcoming_30_days
    FROM medical_records`,
    [todayStr, todayStr, plus30]
  );

  return {
    records,
    stats: {
      totalRecords: Number(stats?.total_records || 0),
      vaccinations: Number(stats?.vaccinations || 0),
      treatments: Number(stats?.treatments || 0),
      overdueCount: Number(stats?.overdue_count || 0),
      upcoming30Days: Number(stats?.upcoming_30_days || 0),
    },
  };
};

const getUpcomingReminders = async ({ daysAhead = 30 } = {}) => {
  const safeDays = Math.min(Math.max(Number(daysAhead) || 30, 1), 180);
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const cutoffStr = new Date(todayUtc + safeDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [rows] = await pool.query(
    `SELECT
      mr.id,
      mr.animal_id,
      mr.record_type,
      mr.title,
      mr.vet_name,
      mr.clinic_name,
      mr.next_due_date,
      sa.name AS animal_name,
      sa.species AS animal_species,
      sa.kennel_code,
      s.name AS shelter_name
     FROM medical_records mr
     INNER JOIN shelter_animals sa ON mr.animal_id = sa.id
     INNER JOIN shelters s ON sa.shelter_id = s.id
     WHERE mr.next_due_date IS NOT NULL
       AND sa.care_status IN ('in_shelter', 'fostered')
       AND mr.next_due_date <= ?
     ORDER BY mr.next_due_date ASC
     LIMIT 30`,
    [cutoffStr]
  );

  return rows.map((row) => {
    const dueStr =
      row.next_due_date instanceof Date
        ? row.next_due_date.toISOString().slice(0, 10)
        : String(row.next_due_date).slice(0, 10);
    const [y, m, d] = dueStr.split('-').map(Number);
    const dueUtc = Date.UTC(y, (m || 1) - 1, d || 1);
    const days = Math.round((dueUtc - todayUtc) / (24 * 60 * 60 * 1000));
    let urgency = 'upcoming';
    if (days < 0) urgency = 'overdue';
    else if (days <= 7) urgency = 'due_soon';
    return { ...row, next_due_date: dueStr, days_until_due: days, urgency };
  });
};

const createRecord = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO medical_records (
      animal_id, recorded_by, record_type, title, vet_name, clinic_name,
      treatment_date, next_due_date, medication, cost, notes, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.animal_id,
      data.recorded_by,
      data.record_type,
      data.title,
      data.vet_name,
      data.clinic_name,
      data.treatment_date,
      data.next_due_date,
      data.medication,
      data.cost,
      data.notes,
      data.status,
    ]
  );
  return findRecordById(result.insertId);
};

const updateRecord = async (id, data) => {
  await pool.query(
    `UPDATE medical_records
     SET animal_id = ?,
         record_type = ?,
         title = ?,
         vet_name = ?,
         clinic_name = ?,
         treatment_date = ?,
         next_due_date = ?,
         medication = ?,
         cost = ?,
         notes = ?,
         status = ?
     WHERE id = ?`,
    [
      data.animal_id,
      data.record_type,
      data.title,
      data.vet_name,
      data.clinic_name,
      data.treatment_date,
      data.next_due_date,
      data.medication,
      data.cost,
      data.notes,
      data.status,
      id,
    ]
  );
  return findRecordById(id);
};

const deleteRecord = async (id) => {
  await pool.query('DELETE FROM medical_records WHERE id = ?', [id]);
};

module.exports = {
  findRecordById,
  listRecords,
  getUpcomingReminders,
  createRecord,
  updateRecord,
  deleteRecord,
};
