const { pool } = require('../../config/db');

const ANIMAL_SELECT = `
  SELECT
    a.id,
    a.posted_by,
    a.name,
    a.species,
    a.breed,
    a.age_group,
    a.age_label,
    a.gender,
    a.size,
    a.color,
    a.location,
    a.city,
    a.shelter_name,
    a.vaccinated,
    a.neutered,
    a.health_status,
    a.temperament,
    a.adoption_fee,
    a.description,
    a.image_url,
    a.image_public_id,
    a.status,
    a.created_at,
    a.updated_at,
    u.name AS poster_name,
    u.email AS poster_email,
    u.phone AS poster_phone,
    u.role AS poster_role,
    (
      SELECT COUNT(*)
      FROM adoption_requests r
      WHERE r.animal_id = a.id AND r.status = 'pending'
    ) AS pending_requests_count
  FROM adoption_animals a
  INNER JOIN users u ON a.posted_by = u.id
`;

const REQUEST_SELECT = `
  SELECT
    r.id,
    r.animal_id,
    r.applicant_id,
    r.applicant_phone,
    r.applicant_address,
    r.living_situation,
    r.has_other_pets,
    r.experience_notes,
    r.reason,
    r.status,
    r.reviewer_id,
    r.reviewer_notes,
    r.reviewed_at,
    r.created_at,
    r.updated_at,
    a.name AS animal_name,
    a.species AS animal_species,
    a.breed AS animal_breed,
    a.age_group AS animal_age_group,
    a.age_label AS animal_age_label,
    a.gender AS animal_gender,
    a.location AS animal_location,
    a.city AS animal_city,
    a.shelter_name AS animal_shelter_name,
    a.image_url AS animal_image_url,
    a.status AS animal_status,
    a.posted_by AS animal_posted_by,
    applicant.name AS applicant_name,
    applicant.email AS applicant_email,
    applicant.avatar_url AS applicant_avatar,
    reviewer.name AS reviewer_name
  FROM adoption_requests r
  INNER JOIN adoption_animals a ON r.animal_id = a.id
  INNER JOIN users applicant ON r.applicant_id = applicant.id
  LEFT JOIN users reviewer ON r.reviewer_id = reviewer.id
`;

const listAnimals = async ({
  species,
  breed,
  ageGroup,
  gender,
  status,
  vaccinated,
  search,
  postedBy,
  page = 1,
  limit = 9,
} = {}) => {
  const conditions = [];
  const params = [];

  if (species && species !== 'all') {
    conditions.push('LOWER(a.species) = LOWER(?)');
    params.push(species);
  }

  if (breed && breed.trim()) {
    conditions.push('a.breed LIKE ?');
    params.push(`%${breed.trim()}%`);
  }

  if (ageGroup && ['baby', 'young', 'adult', 'senior'].includes(ageGroup)) {
    conditions.push('a.age_group = ?');
    params.push(ageGroup);
  }

  if (gender && ['male', 'female', 'unknown'].includes(gender)) {
    conditions.push('a.gender = ?');
    params.push(gender);
  }

  if (status && ['available', 'pending', 'adopted'].includes(status)) {
    conditions.push('a.status = ?');
    params.push(status);
  }

  if (vaccinated === true || vaccinated === 'true' || vaccinated === '1') {
    conditions.push('a.vaccinated = 1');
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      '(a.name LIKE ? OR a.breed LIKE ? OR a.color LIKE ? OR a.location LIKE ? OR a.city LIKE ? OR a.shelter_name LIKE ? OR a.temperament LIKE ? OR a.description LIKE ?)'
    );
    params.push(term, term, term, term, term, term, term, term);
  }

  if (postedBy) {
    conditions.push('a.posted_by = ?');
    params.push(postedBy);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 9, 1), 50);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM adoption_animals a ${whereClause}`,
    params
  );

  const [animals] = await pool.query(
    `${ANIMAL_SELECT}
     ${whereClause}
     ORDER BY CASE a.status WHEN 'available' THEN 1 WHEN 'pending' THEN 2 WHEN 'adopted' THEN 3 ELSE 4 END, a.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const [[stats]] = await pool.query(`
    SELECT
      COUNT(*) AS total_animals,
      SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available_animals,
      SUM(CASE WHEN status = 'adopted' THEN 1 ELSE 0 END) AS adopted_animals,
      SUM(CASE WHEN vaccinated = 1 THEN 1 ELSE 0 END) AS vaccinated_animals
    FROM adoption_animals
  `);

  const total = Number(countRow?.total || 0);

  return {
    animals,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
    stats: {
      totalAnimals: Number(stats?.total_animals || 0),
      availableAnimals: Number(stats?.available_animals || 0),
      adoptedAnimals: Number(stats?.adopted_animals || 0),
      vaccinatedAnimals: Number(stats?.vaccinated_animals || 0),
    },
  };
};

const findAnimalById = async (id) => {
  const [rows] = await pool.query(`${ANIMAL_SELECT} WHERE a.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const createAnimal = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO adoption_animals (
      posted_by, name, species, breed, age_group, age_label, gender, size,
      color, location, city, shelter_name, vaccinated, neutered, health_status,
      temperament, adoption_fee, description, image_url, image_public_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.posted_by,
      data.name,
      data.species,
      data.breed,
      data.age_group,
      data.age_label,
      data.gender,
      data.size,
      data.color,
      data.location,
      data.city,
      data.shelter_name,
      data.vaccinated ? 1 : 0,
      data.neutered ? 1 : 0,
      data.health_status,
      data.temperament,
      data.adoption_fee,
      data.description,
      data.image_url,
      data.image_public_id,
      data.status || 'available',
    ]
  );
  return findAnimalById(result.insertId);
};

const updateAnimal = async (id, data) => {
  await pool.query(
    `UPDATE adoption_animals
     SET name = ?,
         species = ?,
         breed = ?,
         age_group = ?,
         age_label = ?,
         gender = ?,
         size = ?,
         color = ?,
         location = ?,
         city = ?,
         shelter_name = ?,
         vaccinated = ?,
         neutered = ?,
         health_status = ?,
         temperament = ?,
         adoption_fee = ?,
         description = ?,
         image_url = ?,
         image_public_id = ?,
         status = ?
     WHERE id = ?`,
    [
      data.name,
      data.species,
      data.breed,
      data.age_group,
      data.age_label,
      data.gender,
      data.size,
      data.color,
      data.location,
      data.city,
      data.shelter_name,
      data.vaccinated ? 1 : 0,
      data.neutered ? 1 : 0,
      data.health_status,
      data.temperament,
      data.adoption_fee,
      data.description,
      data.image_url,
      data.image_public_id,
      data.status,
      id,
    ]
  );
  return findAnimalById(id);
};

const deleteAnimal = async (id) => {
  await pool.query('DELETE FROM adoption_animals WHERE id = ?', [id]);
};

const findRequestById = async (id) => {
  const [rows] = await pool.query(`${REQUEST_SELECT} WHERE r.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const findActiveUserRequestForAnimal = async (animalId, applicantId) => {
  const [rows] = await pool.query(
    `SELECT * FROM adoption_requests
     WHERE animal_id = ? AND applicant_id = ? AND status IN ('pending', 'approved')
     ORDER BY created_at DESC
     LIMIT 1`,
    [animalId, applicantId]
  );
  return rows[0] || null;
};

const findLatestUserRequestForAnimal = async (animalId, applicantId) => {
  const [rows] = await pool.query(
    `${REQUEST_SELECT}
     WHERE r.animal_id = ? AND r.applicant_id = ?
     ORDER BY r.created_at DESC
     LIMIT 1`,
    [animalId, applicantId]
  );
  return rows[0] || null;
};

const createAdoptionRequest = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO adoption_requests (
      animal_id, applicant_id, applicant_phone, applicant_address,
      living_situation, has_other_pets, experience_notes, reason, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [
      data.animal_id,
      data.applicant_id,
      data.applicant_phone,
      data.applicant_address,
      data.living_situation,
      data.has_other_pets ? 1 : 0,
      data.experience_notes,
      data.reason,
    ]
  );
  return findRequestById(result.insertId);
};

const listMyRequests = async ({ applicantId, status = 'all' }) => {
  const conditions = ['r.applicant_id = ?'];
  const params = [applicantId];

  if (status && ['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
    conditions.push('r.status = ?');
    params.push(status);
  }

  const [requests] = await pool.query(
    `${REQUEST_SELECT}
     WHERE ${conditions.join(' AND ')}
     ORDER BY CASE r.status WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 WHEN 'rejected' THEN 3 WHEN 'cancelled' THEN 4 ELSE 5 END, r.created_at DESC`,
    params
  );

  const [[summary]] = await pool.query(
    `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
      SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected,
      SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
     FROM adoption_requests
     WHERE applicant_id = ?`,
    [applicantId]
  );

  return {
    requests,
    summary: {
      total: Number(summary?.total || 0),
      pending: Number(summary?.pending || 0),
      approved: Number(summary?.approved || 0),
      rejected: Number(summary?.rejected || 0),
      cancelled: Number(summary?.cancelled || 0),
    },
  };
};

const listManageRequests = async ({ userId, role, status = 'all', animalId = null }) => {
  const conditions = [];
  const params = [];

  if (role !== 'admin') {
    conditions.push('a.posted_by = ?');
    params.push(userId);
  }

  if (status && ['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
    conditions.push('r.status = ?');
    params.push(status);
  }

  if (animalId) {
    conditions.push('r.animal_id = ?');
    params.push(animalId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [requests] = await pool.query(
    `${REQUEST_SELECT}
     ${whereClause}
     ORDER BY CASE r.status WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 WHEN 'rejected' THEN 3 WHEN 'cancelled' THEN 4 ELSE 5 END, r.created_at DESC`,
    params
  );

  const summaryWhere = role === 'admin' ? '1=1' : 'a.posted_by = ?';
  const summaryParams = role === 'admin' ? [] : [userId];

  const [[summary]] = await pool.query(
    `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN r.status = 'approved' THEN 1 ELSE 0 END) AS approved,
      SUM(CASE WHEN r.status = 'rejected' THEN 1 ELSE 0 END) AS rejected,
      SUM(CASE WHEN r.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
     FROM adoption_requests r
     INNER JOIN adoption_animals a ON r.animal_id = a.id
     WHERE ${summaryWhere}`,
    summaryParams
  );

  return {
    requests,
    summary: {
      total: Number(summary?.total || 0),
      pending: Number(summary?.pending || 0),
      approved: Number(summary?.approved || 0),
      rejected: Number(summary?.rejected || 0),
      cancelled: Number(summary?.cancelled || 0),
    },
  };
};

const cancelRequest = async (requestId) => {
  await pool.query(
    "UPDATE adoption_requests SET status = 'cancelled' WHERE id = ? AND status = 'pending'",
    [requestId]
  );
  return findRequestById(requestId);
};

/**
 * Atomically approves or rejects an adoption request.
 * Locks the target animal row to guarantee at most one approved adoption per animal.
 */
const reviewRequest = async (requestId, { status, reviewerId, reviewerNotes }) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [[reqRow]] = await connection.query(
      'SELECT id, animal_id, status FROM adoption_requests WHERE id = ? FOR UPDATE',
      [requestId]
    );

    if (!reqRow) {
      await connection.rollback();
      return { error: 'Adoption request not found.', statusCode: 404 };
    }

    if (reqRow.status !== 'pending') {
      await connection.rollback();
      return {
        error: `This adoption request has already been ${reqRow.status}.`,
        statusCode: 400,
      };
    }

    const [[animalRow]] = await connection.query(
      'SELECT id, status FROM adoption_animals WHERE id = ? FOR UPDATE',
      [reqRow.animal_id]
    );

    if (!animalRow) {
      await connection.rollback();
      return { error: 'Associated animal listing not found.', statusCode: 404 };
    }

    if (status === 'approved') {
      if (animalRow.status === 'adopted') {
        await connection.rollback();
        return {
          error: 'This animal has already been adopted. Multiple approvals are not allowed.',
          statusCode: 409,
        };
      }

      const [[existingApproved]] = await connection.query(
        "SELECT id FROM adoption_requests WHERE animal_id = ? AND status = 'approved' LIMIT 1",
        [reqRow.animal_id]
      );

      if (existingApproved) {
        await connection.rollback();
        return {
          error: 'Another adoption request has already been approved for this animal.',
          statusCode: 409,
        };
      }

      await connection.query(
        `UPDATE adoption_requests
         SET status = 'approved', reviewer_id = ?, reviewer_notes = ?, reviewed_at = NOW()
         WHERE id = ?`,
        [reviewerId, reviewerNotes, requestId]
      );

      await connection.query(
        "UPDATE adoption_animals SET status = 'adopted' WHERE id = ?",
        [reqRow.animal_id]
      );

      // Auto-close all competing pending requests for the same animal
      await connection.query(
        `UPDATE adoption_requests
         SET status = 'rejected',
             reviewer_id = ?,
             reviewer_notes = 'Another adoption application was approved for this animal.',
             reviewed_at = NOW()
         WHERE animal_id = ? AND id != ? AND status = 'pending'`,
        [reviewerId, reqRow.animal_id, requestId]
      );
    } else {
      await connection.query(
        `UPDATE adoption_requests
         SET status = 'rejected', reviewer_id = ?, reviewer_notes = ?, reviewed_at = NOW()
         WHERE id = ?`,
        [reviewerId, reviewerNotes, requestId]
      );
    }

    await connection.commit();
    const updatedRequest = await findRequestById(requestId);
    return { request: updatedRequest };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  listAnimals,
  findAnimalById,
  createAnimal,
  updateAnimal,
  deleteAnimal,
  findRequestById,
  findActiveUserRequestForAnimal,
  findLatestUserRequestForAnimal,
  createAdoptionRequest,
  listMyRequests,
  listManageRequests,
  cancelRequest,
  reviewRequest,
};
