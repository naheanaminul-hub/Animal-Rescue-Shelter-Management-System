const { pool } = require('../../config/db');

const RESCUE_SELECT = `
  SELECT
    r.id,
    r.reporter_id,
    r.assigned_volunteer_id,
    r.title,
    r.animal_type,
    r.animal_count,
    r.condition_summary,
    r.severity,
    r.location,
    r.city,
    r.landmark,
    r.contact_phone,
    r.description,
    r.image_url,
    r.image_public_id,
    r.status,
    r.resolution_notes,
    r.dispatched_at,
    r.rescued_at,
    r.closed_at,
    r.created_at,
    r.updated_at,
    rep.name AS reporter_name,
    rep.email AS reporter_email,
    rep.phone AS reporter_profile_phone,
    vol.name AS volunteer_name,
    vol.phone AS volunteer_phone,
    vol.email AS volunteer_email,
    vol.role AS volunteer_role
  FROM rescue_reports r
  INNER JOIN users rep ON r.reporter_id = rep.id
  LEFT JOIN users vol ON r.assigned_volunteer_id = vol.id
`;

const findRescueById = async (id) => {
  const [rows] = await pool.query(`${RESCUE_SELECT} WHERE r.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const listRescues = async ({
  status,
  severity,
  animalType,
  search,
  reporterId = null,
  assignedVolunteerId = null,
  unassignedOnly = false,
  page = 1,
  limit = 12,
} = {}) => {
  const conditions = [];
  const params = [];

  if (status && ['reported', 'dispatched', 'rescued', 'closed'].includes(status)) {
    conditions.push('r.status = ?');
    params.push(status);
  }

  if (severity && ['low', 'medium', 'high', 'critical'].includes(severity)) {
    conditions.push('r.severity = ?');
    params.push(severity);
  }

  if (animalType && animalType !== 'all') {
    conditions.push('LOWER(r.animal_type) = LOWER(?)');
    params.push(animalType);
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      '(r.title LIKE ? OR r.animal_type LIKE ? OR r.condition_summary LIKE ? OR r.location LIKE ? OR r.city LIKE ? OR r.landmark LIKE ? OR r.description LIKE ?)'
    );
    params.push(term, term, term, term, term, term, term);
  }

  if (reporterId) {
    conditions.push('r.reporter_id = ?');
    params.push(reporterId);
  }

  if (assignedVolunteerId) {
    conditions.push('r.assigned_volunteer_id = ?');
    params.push(assignedVolunteerId);
  }

  if (unassignedOnly) {
    conditions.push('r.assigned_volunteer_id IS NULL');
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM rescue_reports r ${whereClause}`,
    params
  );

  const [rescues] = await pool.query(
    `${RESCUE_SELECT}
     ${whereClause}
     ORDER BY
       CASE r.status WHEN 'reported' THEN 1 WHEN 'dispatched' THEN 2 WHEN 'rescued' THEN 3 WHEN 'closed' THEN 4 ELSE 5 END,
       CASE r.severity WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 WHEN 'low' THEN 4 ELSE 5 END,
       r.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const statsWhere = reporterId ? 'WHERE reporter_id = ?' : '';
  const statsParams = reporterId ? [reporterId] : [];

  const [[stats]] = await pool.query(
    `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'reported' THEN 1 ELSE 0 END) AS reported,
      SUM(CASE WHEN status = 'dispatched' THEN 1 ELSE 0 END) AS dispatched,
      SUM(CASE WHEN status = 'rescued' THEN 1 ELSE 0 END) AS rescued,
      SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed,
      SUM(CASE WHEN severity = 'critical' AND status IN ('reported', 'dispatched') THEN 1 ELSE 0 END) AS active_critical
     FROM rescue_reports
     ${statsWhere}`,
    statsParams
  );

  const total = Number(countRow?.total || 0);

  return {
    rescues,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
    stats: {
      total: Number(stats?.total || 0),
      reported: Number(stats?.reported || 0),
      dispatched: Number(stats?.dispatched || 0),
      rescued: Number(stats?.rescued || 0),
      closed: Number(stats?.closed || 0),
      activeCritical: Number(stats?.active_critical || 0),
    },
  };
};

const createRescue = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO rescue_reports (
      reporter_id, title, animal_type, animal_count, condition_summary,
      severity, location, city, landmark, contact_phone, description,
      image_url, image_public_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'reported')`,
    [
      data.reporter_id,
      data.title,
      data.animal_type,
      data.animal_count,
      data.condition_summary,
      data.severity,
      data.location,
      data.city,
      data.landmark,
      data.contact_phone,
      data.description,
      data.image_url,
      data.image_public_id,
    ]
  );
  return findRescueById(result.insertId);
};

/**
 * Atomically assigns a volunteer/responder to a rescue case and dispatches it.
 */
const assignRescue = async (rescueId, volunteerId, { allowReassign = false } = {}) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [[existing]] = await connection.query(
      'SELECT id, status, assigned_volunteer_id FROM rescue_reports WHERE id = ? FOR UPDATE',
      [rescueId]
    );

    if (!existing) {
      await connection.rollback();
      return { error: 'Rescue report not found.', statusCode: 404 };
    }

    if (existing.status === 'closed' || existing.status === 'rescued') {
      await connection.rollback();
      return {
        error: `Cannot assign a responder to a case that is already ${existing.status}.`,
        statusCode: 400,
      };
    }

    if (existing.assigned_volunteer_id && !allowReassign) {
      await connection.rollback();
      return {
        error: 'This rescue case has already been claimed by another responder.',
        statusCode: 409,
      };
    }

    await connection.query(
      `UPDATE rescue_reports
       SET assigned_volunteer_id = ?,
           status = 'dispatched',
           dispatched_at = COALESCE(dispatched_at, NOW())
       WHERE id = ?`,
      [volunteerId, rescueId]
    );

    await connection.commit();
    const updated = await findRescueById(rescueId);
    return { rescue: updated };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const updateRescueStatus = async (rescueId, { status, resolutionNotes = null, actorId = null }) => {
  const updates = ['status = ?'];
  const params = [status];

  if (resolutionNotes !== null) {
    updates.push('resolution_notes = ?');
    params.push(resolutionNotes);
  }

  if (status === 'dispatched') {
    updates.push('dispatched_at = COALESCE(dispatched_at, NOW())');
    if (actorId) {
      updates.push('assigned_volunteer_id = COALESCE(assigned_volunteer_id, ?)');
      params.push(actorId);
    }
  } else if (status === 'rescued') {
    updates.push('dispatched_at = COALESCE(dispatched_at, NOW())');
    updates.push('rescued_at = COALESCE(rescued_at, NOW())');
    if (actorId) {
      updates.push('assigned_volunteer_id = COALESCE(assigned_volunteer_id, ?)');
      params.push(actorId);
    }
  } else if (status === 'closed') {
    updates.push('closed_at = NOW()');
  } else if (status === 'reported') {
    updates.push('assigned_volunteer_id = NULL');
    updates.push('dispatched_at = NULL');
  }

  params.push(rescueId);
  await pool.query(`UPDATE rescue_reports SET ${updates.join(', ')} WHERE id = ?`, params);
  return findRescueById(rescueId);
};

const deleteRescue = async (id) => {
  await pool.query('DELETE FROM rescue_reports WHERE id = ?', [id]);
};

const listResponders = async () => {
  const [rows] = await pool.query(
    `SELECT id, name, email, phone, role
     FROM users
     WHERE role IN ('volunteer', 'shelter_staff', 'admin') AND status = 'active'
     ORDER BY CASE role WHEN 'volunteer' THEN 1 WHEN 'shelter_staff' THEN 2 WHEN 'admin' THEN 3 ELSE 4 END, name ASC`
  );
  return rows;
};

const findResponderById = async (id) => {
  const [rows] = await pool.query(
    `SELECT id, name, role, status
     FROM users
     WHERE id = ? AND role IN ('volunteer', 'shelter_staff', 'admin') AND status = 'active'
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
};

module.exports = {
  findRescueById,
  listRescues,
  createRescue,
  assignRescue,
  updateRescueStatus,
  deleteRescue,
  listResponders,
  findResponderById,
};
