const { pool } = require('../../config/db');

const SHELTER_SELECT = `
  SELECT
    s.id,
    s.manager_id,
    s.name,
    s.address,
    s.city,
    s.phone,
    s.email,
    s.capacity,
    s.description,
    s.status,
    s.created_at,
    s.updated_at,
    u.name AS manager_name,
    u.email AS manager_email,
    (
      SELECT COUNT(*)
      FROM shelter_animals sa
      WHERE sa.shelter_id = s.id AND sa.care_status = 'in_shelter'
    ) AS current_occupancy,
    (
      SELECT COUNT(*)
      FROM shelter_animals sa
      WHERE sa.shelter_id = s.id
    ) AS total_animals_recorded
  FROM shelters s
  INNER JOIN users u ON s.manager_id = u.id
`;

const ANIMAL_SELECT = `
  SELECT
    sa.id,
    sa.shelter_id,
    sa.rescue_report_id,
    sa.recorded_by,
    sa.name,
    sa.species,
    sa.breed,
    sa.age_label,
    sa.gender,
    sa.color,
    sa.intake_date,
    sa.health_status,
    sa.care_status,
    sa.kennel_code,
    sa.notes,
    sa.image_url,
    sa.image_public_id,
    sa.created_at,
    sa.updated_at,
    s.name AS shelter_name,
    s.city AS shelter_city,
    s.manager_id AS shelter_manager_id,
    rr.title AS rescue_title,
    rr.location AS rescue_location,
    u.name AS recorded_by_name,
    (
      SELECT COUNT(*)
      FROM medical_records mr
      WHERE mr.animal_id = sa.id
    ) AS medical_records_count,
    (
      SELECT MIN(mr.next_due_date)
      FROM medical_records mr
      WHERE mr.animal_id = sa.id AND mr.next_due_date IS NOT NULL
    ) AS next_medical_due
  FROM shelter_animals sa
  INNER JOIN shelters s ON sa.shelter_id = s.id
  LEFT JOIN rescue_reports rr ON sa.rescue_report_id = rr.id
  INNER JOIN users u ON sa.recorded_by = u.id
`;

const enrichShelter = (row) => {
  if (!row) return null;
  const capacity = Number(row.capacity || 0);
  const occupied = Number(row.current_occupancy || 0);
  const availableSlots = Math.max(capacity - occupied, 0);
  const occupancyPct = capacity > 0 ? Math.min(Math.round((occupied / capacity) * 100), 100) : 0;
  return {
    ...row,
    capacity,
    current_occupancy: occupied,
    total_animals_recorded: Number(row.total_animals_recorded || 0),
    available_slots: availableSlots,
    occupancy_pct: occupancyPct,
  };
};

const listShelters = async ({ city, status, search } = {}) => {
  const conditions = [];
  const params = [];

  if (city && city.trim()) {
    conditions.push('s.city LIKE ?');
    params.push(`%${city.trim()}%`);
  }
  if (status && ['active', 'full', 'inactive'].includes(status)) {
    conditions.push('s.status = ?');
    params.push(status);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(s.name LIKE ? OR s.address LIKE ? OR s.city LIKE ? OR s.description LIKE ?)');
    params.push(term, term, term, term);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query(
    `${SHELTER_SELECT} ${whereClause} ORDER BY CASE s.status WHEN 'active' THEN 1 WHEN 'full' THEN 2 WHEN 'inactive' THEN 3 ELSE 4 END, s.created_at DESC`,
    params
  );

  const shelters = rows.map(enrichShelter);

  const summary = shelters.reduce(
    (acc, sh) => {
      acc.totalShelters += 1;
      if (sh.status !== 'inactive') {
        acc.totalCapacity += sh.capacity;
        acc.totalOccupied += sh.current_occupancy;
        acc.availableSlots += sh.available_slots;
      }
      return acc;
    },
    { totalShelters: 0, totalCapacity: 0, totalOccupied: 0, availableSlots: 0 }
  );

  return { shelters, summary };
};

const findShelterById = async (id) => {
  const [rows] = await pool.query(`${SHELTER_SELECT} WHERE s.id = ? LIMIT 1`, [id]);
  return enrichShelter(rows[0] || null);
};

const createShelter = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO shelters (manager_id, name, address, city, phone, email, capacity, description, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.manager_id,
      data.name,
      data.address,
      data.city,
      data.phone,
      data.email,
      data.capacity,
      data.description,
      data.status || 'active',
    ]
  );
  return findShelterById(result.insertId);
};

const updateShelter = async (id, data) => {
  await pool.query(
    `UPDATE shelters
     SET name = ?, address = ?, city = ?, phone = ?, email = ?, capacity = ?, description = ?, status = ?
     WHERE id = ?`,
    [
      data.name,
      data.address,
      data.city,
      data.phone,
      data.email,
      data.capacity,
      data.description,
      data.status,
      id,
    ]
  );
  return findShelterById(id);
};

const deleteShelter = async (id) => {
  await pool.query('DELETE FROM shelters WHERE id = ?', [id]);
};

const listShelterAnimals = async ({
  shelterId,
  species,
  careStatus,
  healthStatus,
  search,
} = {}) => {
  const conditions = [];
  const params = [];

  if (shelterId) {
    conditions.push('sa.shelter_id = ?');
    params.push(shelterId);
  }
  if (species && species !== 'all') {
    conditions.push('LOWER(sa.species) = LOWER(?)');
    params.push(species);
  }
  if (careStatus && ['in_shelter', 'fostered', 'adopted', 'released'].includes(careStatus)) {
    conditions.push('sa.care_status = ?');
    params.push(careStatus);
  }
  if (
    healthStatus &&
    ['healthy', 'under_treatment', 'recovering', 'critical'].includes(healthStatus)
  ) {
    conditions.push('sa.health_status = ?');
    params.push(healthStatus);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      '(sa.name LIKE ? OR sa.breed LIKE ? OR sa.kennel_code LIKE ? OR s.name LIKE ? OR sa.notes LIKE ?)'
    );
    params.push(term, term, term, term, term);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [animals] = await pool.query(
    `${ANIMAL_SELECT}
     ${whereClause}
     ORDER BY CASE sa.care_status WHEN 'in_shelter' THEN 1 WHEN 'fostered' THEN 2 WHEN 'adopted' THEN 3 WHEN 'released' THEN 4 ELSE 5 END, sa.created_at DESC`,
    params
  );

  return animals;
};

const findShelterAnimalById = async (id) => {
  const [rows] = await pool.query(`${ANIMAL_SELECT} WHERE sa.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const createShelterAnimal = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO shelter_animals (
      shelter_id, rescue_report_id, recorded_by, name, species, breed, age_label,
      gender, color, intake_date, health_status, care_status, kennel_code, notes,
      image_url, image_public_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.shelter_id,
      data.rescue_report_id,
      data.recorded_by,
      data.name,
      data.species,
      data.breed,
      data.age_label,
      data.gender,
      data.color,
      data.intake_date,
      data.health_status,
      data.care_status,
      data.kennel_code,
      data.notes,
      data.image_url,
      data.image_public_id,
    ]
  );
  return findShelterAnimalById(result.insertId);
};

const updateShelterAnimal = async (id, data) => {
  await pool.query(
    `UPDATE shelter_animals
     SET shelter_id = ?,
         rescue_report_id = ?,
         name = ?,
         species = ?,
         breed = ?,
         age_label = ?,
         gender = ?,
         color = ?,
         intake_date = ?,
         health_status = ?,
         care_status = ?,
         kennel_code = ?,
         notes = ?,
         image_url = ?,
         image_public_id = ?
     WHERE id = ?`,
    [
      data.shelter_id,
      data.rescue_report_id,
      data.name,
      data.species,
      data.breed,
      data.age_label,
      data.gender,
      data.color,
      data.intake_date,
      data.health_status,
      data.care_status,
      data.kennel_code,
      data.notes,
      data.image_url,
      data.image_public_id,
      id,
    ]
  );
  return findShelterAnimalById(id);
};

const deleteShelterAnimal = async (id) => {
  await pool.query('DELETE FROM shelter_animals WHERE id = ?', [id]);
};

const listLinkableRescues = async () => {
  const [rows] = await pool.query(
    `SELECT id, title, animal_type, location, status, created_at
     FROM rescue_reports
     WHERE status IN ('dispatched', 'rescued', 'closed')
     ORDER BY created_at DESC
     LIMIT 40`
  );
  return rows;
};

module.exports = {
  listShelters,
  findShelterById,
  createShelter,
  updateShelter,
  deleteShelter,
  listShelterAnimals,
  findShelterAnimalById,
  createShelterAnimal,
  updateShelterAnimal,
  deleteShelterAnimal,
  listLinkableRescues,
};
