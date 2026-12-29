const { pool } = require('../../config/db');

const normalizePagination = (page, limit) => {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
  const safePage = Math.max(Number(page) || 1, 1);
  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
  };
};

const getPlatformStats = async () => {
  const [
    [[users]],
    [[lostFound]],
    [[claims]],
    [[adoptionAnimals]],
    [[adoptionRequests]],
    [[marketplace]],
    [[rescues]],
    [[shelters]],
    [[shelterOccupancy]],
  ] = await Promise.all([
    pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) AS suspended,
        SUM(CASE WHEN status = 'banned' THEN 1 ELSE 0 END) AS banned,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS admins,
        SUM(CASE WHEN role = 'volunteer' THEN 1 ELSE 0 END) AS volunteers,
        SUM(CASE WHEN role = 'shelter_staff' THEN 1 ELSE 0 END) AS shelter_staff
      FROM users
    `),
    pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
        SUM(CASE WHEN post_type = 'lost' THEN 1 ELSE 0 END) AS lost_count,
        SUM(CASE WHEN post_type = 'found' THEN 1 ELSE 0 END) AS found_count
      FROM lost_found_posts
    `),
    pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
      FROM ownership_claims
    `),
    pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available,
        SUM(CASE WHEN status = 'adopted' THEN 1 ELSE 0 END) AS adopted
      FROM adoption_animals
    `),
    pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
      FROM adoption_requests
    `),
    pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status = 'sold' THEN 1 ELSE 0 END) AS sold,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) AS inactive
      FROM marketplace_listings
    `),
    pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'reported' THEN 1 ELSE 0 END) AS reported,
        SUM(CASE WHEN status = 'dispatched' THEN 1 ELSE 0 END) AS dispatched,
        SUM(CASE WHEN status = 'rescued' THEN 1 ELSE 0 END) AS rescued,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed,
        SUM(CASE WHEN status IN ('reported', 'dispatched') THEN 1 ELSE 0 END) AS active_requests,
        SUM(CASE WHEN severity = 'critical' AND status IN ('reported', 'dispatched') THEN 1 ELSE 0 END) AS active_critical
      FROM rescue_reports
    `),
    pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN is_verified = 1 THEN 1 ELSE 0 END) AS verified,
        SUM(CASE WHEN is_verified = 0 THEN 1 ELSE 0 END) AS pending_verification,
        SUM(CASE WHEN status != 'inactive' THEN capacity ELSE 0 END) AS total_capacity
      FROM shelters
    `),
    pool.query(`
      SELECT COUNT(*) AS occupied
      FROM shelter_animals
      WHERE care_status = 'in_shelter'
    `),
  ]);

  return {
    users: {
      total: Number(users?.total || 0),
      active: Number(users?.active || 0),
      suspended: Number(users?.suspended || 0),
      banned: Number(users?.banned || 0),
      admins: Number(users?.admins || 0),
      volunteers: Number(users?.volunteers || 0),
      shelterStaff: Number(users?.shelter_staff || 0),
    },
    lostFound: {
      total: Number(lostFound?.total || 0),
      active: Number(lostFound?.active || 0),
      resolved: Number(lostFound?.resolved || 0),
      lost: Number(lostFound?.lost_count || 0),
      found: Number(lostFound?.found_count || 0),
    },
    claims: {
      total: Number(claims?.total || 0),
      pending: Number(claims?.pending || 0),
      approved: Number(claims?.approved || 0),
      rejected: Number(claims?.rejected || 0),
    },
    adoptions: {
      totalAnimals: Number(adoptionAnimals?.total || 0),
      availableAnimals: Number(adoptionAnimals?.available || 0),
      adoptedAnimals: Number(adoptionAnimals?.adopted || 0),
      totalRequests: Number(adoptionRequests?.total || 0),
      pendingRequests: Number(adoptionRequests?.pending || 0),
      approvedRequests: Number(adoptionRequests?.approved || 0),
      rejectedRequests: Number(adoptionRequests?.rejected || 0),
    },
    marketplace: {
      total: Number(marketplace?.total || 0),
      active: Number(marketplace?.active || 0),
      sold: Number(marketplace?.sold || 0),
      inactive: Number(marketplace?.inactive || 0),
    },
    rescues: {
      total: Number(rescues?.total || 0),
      reported: Number(rescues?.reported || 0),
      dispatched: Number(rescues?.dispatched || 0),
      rescued: Number(rescues?.rescued || 0),
      closed: Number(rescues?.closed || 0),
      active: Number(rescues?.active_requests || 0),
      activeCritical: Number(rescues?.active_critical || 0),
    },
    shelters: {
      total: Number(shelters?.total || 0),
      verified: Number(shelters?.verified || 0),
      pendingVerification: Number(shelters?.pending_verification || 0),
      totalCapacity: Number(shelters?.total_capacity || 0),
      totalOccupied: Number(shelterOccupancy?.occupied || 0),
    },
  };
};

// ============================================================
// 1. Users
// ============================================================
const listUsers = async ({ search, role, status, page, limit }) => {
  const { page: safePage, limit: safeLimit, offset } = normalizePagination(page, limit);
  const conditions = [];
  const params = [];

  if (role && ['user', 'volunteer', 'shelter_staff', 'admin'].includes(role)) {
    conditions.push('role = ?');
    params.push(role);
  }
  if (status && ['active', 'suspended', 'banned'].includes(status)) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(name LIKE ? OR email LIKE ? OR phone LIKE ?)');
    params.push(term, term, term);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [[countRow]] = await pool.query(`SELECT COUNT(*) AS total FROM users ${where}`, params);
  const [rows] = await pool.query(
    `SELECT id, name, email, phone, address, avatar_url, role, status, created_at
     FROM users
     ${where}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);
  return {
    items: rows,
    pagination: { total, page: safePage, limit: safeLimit, totalPages: Math.max(Math.ceil(total / safeLimit), 1) },
  };
};

const findUserById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, name, email, phone, role, status, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
};

const updateUserRole = async (id, role) => {
  await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  return findUserById(id);
};

const updateUserStatus = async (id, status) => {
  await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
  return findUserById(id);
};

const deleteUser = async (id) => {
  await pool.query('DELETE FROM users WHERE id = ?', [id]);
};

// ============================================================
// 2. Lost & Found
// ============================================================
const listLostFound = async ({ search, type, status, page, limit }) => {
  const { page: safePage, limit: safeLimit, offset } = normalizePagination(page, limit);
  const conditions = [];
  const params = [];

  if (type && ['lost', 'found'].includes(type)) {
    conditions.push('p.post_type = ?');
    params.push(type);
  }
  if (status && ['active', 'resolved'].includes(status)) {
    conditions.push('p.status = ?');
    params.push(status);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(p.title LIKE ? OR p.species LIKE ? OR p.location LIKE ? OR u.name LIKE ?)');
    params.push(term, term, term, term);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM lost_found_posts p INNER JOIN users u ON p.user_id = u.id ${where}`,
    params
  );
  const [rows] = await pool.query(
    `SELECT p.id, p.post_type, p.title, p.species, p.breed, p.location, p.city,
            p.event_date, p.status, p.image_url, p.created_at,
            u.name AS reporter_name, u.email AS reporter_email
     FROM lost_found_posts p
     INNER JOIN users u ON p.user_id = u.id
     ${where}
     ORDER BY CASE p.status WHEN 'active' THEN 1 WHEN 'resolved' THEN 2 ELSE 3 END, p.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);
  return {
    items: rows,
    pagination: { total, page: safePage, limit: safeLimit, totalPages: Math.max(Math.ceil(total / safeLimit), 1) },
  };
};

// ============================================================
// 3. Ownership Claims
// ============================================================
const listClaims = async ({ search, status, page, limit }) => {
  const { page: safePage, limit: safeLimit, offset } = normalizePagination(page, limit);
  const conditions = [];
  const params = [];

  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    conditions.push('c.status = ?');
    params.push(status);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(p.title LIKE ? OR claimant.name LIKE ? OR claimant.email LIKE ? OR c.proof_description LIKE ?)');
    params.push(term, term, term, term);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM ownership_claims c
     INNER JOIN lost_found_posts p ON c.post_id = p.id
     INNER JOIN users claimant ON c.claimant_id = claimant.id
     ${where}`,
    params
  );
  const [rows] = await pool.query(
    `SELECT c.id, c.post_id, c.status, c.proof_description, c.identifying_marks,
            c.proof_image_url, c.reviewer_notes, c.created_at,
            p.title AS post_title, p.post_type, p.species,
            claimant.name AS claimant_name, claimant.email AS claimant_email,
            owner.name AS post_owner_name
     FROM ownership_claims c
     INNER JOIN lost_found_posts p ON c.post_id = p.id
     INNER JOIN users claimant ON c.claimant_id = claimant.id
     INNER JOIN users owner ON p.user_id = owner.id
     ${where}
     ORDER BY CASE c.status WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 WHEN 'rejected' THEN 3 ELSE 4 END, c.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);
  return {
    items: rows,
    pagination: { total, page: safePage, limit: safeLimit, totalPages: Math.max(Math.ceil(total / safeLimit), 1) },
  };
};

// ============================================================
// 4. Adoption Requests
// ============================================================
const listAdoptions = async ({ search, status, page, limit }) => {
  const { page: safePage, limit: safeLimit, offset } = normalizePagination(page, limit);
  const conditions = [];
  const params = [];

  if (status && ['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
    conditions.push('r.status = ?');
    params.push(status);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(a.name LIKE ? OR a.species LIKE ? OR applicant.name LIKE ? OR applicant.email LIKE ?)');
    params.push(term, term, term, term);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM adoption_requests r
     INNER JOIN adoption_animals a ON r.animal_id = a.id
     INNER JOIN users applicant ON r.applicant_id = applicant.id
     ${where}`,
    params
  );
  const [rows] = await pool.query(
    `SELECT r.id, r.animal_id, r.status, r.applicant_phone, r.living_situation,
            r.reason, r.reviewer_notes, r.created_at,
            a.name AS animal_name, a.species AS animal_species, a.status AS animal_status, a.image_url AS animal_image_url,
            applicant.name AS applicant_name, applicant.email AS applicant_email
     FROM adoption_requests r
     INNER JOIN adoption_animals a ON r.animal_id = a.id
     INNER JOIN users applicant ON r.applicant_id = applicant.id
     ${where}
     ORDER BY CASE r.status WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 WHEN 'rejected' THEN 3 WHEN 'cancelled' THEN 4 ELSE 5 END, r.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);
  return {
    items: rows,
    pagination: { total, page: safePage, limit: safeLimit, totalPages: Math.max(Math.ceil(total / safeLimit), 1) },
  };
};

const deleteAdoptionRequest = async (id) => {
  const [res] = await pool.query('DELETE FROM adoption_requests WHERE id = ?', [id]);
  return res.affectedRows > 0;
};

// ============================================================
// 5. Marketplace Listings
// ============================================================
const listMarketplace = async ({ search, category, status, page, limit }) => {
  const { page: safePage, limit: safeLimit, offset } = normalizePagination(page, limit);
  const conditions = [];
  const params = [];

  if (category && ['pet', 'food', 'accessories', 'medicine', 'other'].includes(category)) {
    conditions.push('m.category = ?');
    params.push(category);
  }
  if (status && ['active', 'sold', 'inactive'].includes(status)) {
    conditions.push('m.status = ?');
    params.push(status);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(m.title LIKE ? OR m.species LIKE ? OR m.location LIKE ? OR u.name LIKE ?)');
    params.push(term, term, term, term);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM marketplace_listings m INNER JOIN users u ON m.seller_id = u.id ${where}`,
    params
  );
  const [rows] = await pool.query(
    `SELECT m.id, m.title, m.category, m.species, m.price, m.location, m.status, m.image_url, m.created_at,
            u.name AS seller_name, u.email AS seller_email
     FROM marketplace_listings m
     INNER JOIN users u ON m.seller_id = u.id
     ${where}
     ORDER BY CASE m.status WHEN 'active' THEN 1 WHEN 'sold' THEN 2 WHEN 'inactive' THEN 3 ELSE 4 END, m.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);
  return {
    items: rows,
    pagination: { total, page: safePage, limit: safeLimit, totalPages: Math.max(Math.ceil(total / safeLimit), 1) },
  };
};

// ============================================================
// 6. Rescue Requests
// ============================================================
const listRescues = async ({ search, severity, status, page, limit }) => {
  const { page: safePage, limit: safeLimit, offset } = normalizePagination(page, limit);
  const conditions = [];
  const params = [];

  if (severity && ['low', 'medium', 'high', 'critical'].includes(severity)) {
    conditions.push('r.severity = ?');
    params.push(severity);
  }
  if (status && ['reported', 'dispatched', 'rescued', 'closed'].includes(status)) {
    conditions.push('r.status = ?');
    params.push(status);
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(r.title LIKE ? OR r.animal_type LIKE ? OR r.location LIKE ? OR rep.name LIKE ?)');
    params.push(term, term, term, term);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM rescue_reports r INNER JOIN users rep ON r.reporter_id = rep.id ${where}`,
    params
  );
  const [rows] = await pool.query(
    `SELECT r.id, r.title, r.animal_type, r.severity, r.location, r.city, r.status,
            r.resolution_notes, r.created_at,
            rep.name AS reporter_name, rep.phone AS reporter_phone,
            vol.name AS volunteer_name
     FROM rescue_reports r
     INNER JOIN users rep ON r.reporter_id = rep.id
     LEFT JOIN users vol ON r.assigned_volunteer_id = vol.id
     ${where}
     ORDER BY CASE r.status WHEN 'reported' THEN 1 WHEN 'dispatched' THEN 2 WHEN 'rescued' THEN 3 WHEN 'closed' THEN 4 ELSE 5 END,
              CASE r.severity WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 WHEN 'low' THEN 4 ELSE 5 END,
              r.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);
  return {
    items: rows,
    pagination: { total, page: safePage, limit: safeLimit, totalPages: Math.max(Math.ceil(total / safeLimit), 1) },
  };
};

// ============================================================
// 7. Shelters
// ============================================================
const listShelters = async ({ search, status, verified, page, limit }) => {
  const { page: safePage, limit: safeLimit, offset } = normalizePagination(page, limit);
  const conditions = [];
  const params = [];

  if (status && ['active', 'full', 'inactive'].includes(status)) {
    conditions.push('s.status = ?');
    params.push(status);
  }
  if (verified === 'true' || verified === '1') {
    conditions.push('s.is_verified = 1');
  } else if (verified === 'false' || verified === '0') {
    conditions.push('s.is_verified = 0');
  }
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(s.name LIKE ? OR s.city LIKE ? OR s.address LIKE ? OR u.name LIKE ?)');
    params.push(term, term, term, term);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM shelters s INNER JOIN users u ON s.manager_id = u.id ${where}`,
    params
  );
  const [rows] = await pool.query(
    `SELECT s.id, s.name, s.city, s.address, s.phone, s.capacity, s.status, s.is_verified, s.created_at,
            u.name AS manager_name, u.email AS manager_email,
            (SELECT COUNT(*) FROM shelter_animals sa WHERE sa.shelter_id = s.id AND sa.care_status = 'in_shelter') AS current_occupancy
     FROM shelters s
     INNER JOIN users u ON s.manager_id = u.id
     ${where}
     ORDER BY s.is_verified ASC, s.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);
  return {
    items: rows.map((r) => ({
      ...r,
      is_verified: Boolean(r.is_verified),
      current_occupancy: Number(r.current_occupancy || 0),
    })),
    pagination: { total, page: safePage, limit: safeLimit, totalPages: Math.max(Math.ceil(total / safeLimit), 1) },
  };
};

const setShelterVerification = async (id, isVerified) => {
  await pool.query('UPDATE shelters SET is_verified = ? WHERE id = ?', [isVerified ? 1 : 0, id]);
  const [rows] = await pool.query(
    'SELECT id, name, city, status, is_verified FROM shelters WHERE id = ? LIMIT 1',
    [id]
  );
  if (!rows[0]) return null;
  return { ...rows[0], is_verified: Boolean(rows[0].is_verified) };
};

const setShelterStatus = async (id, status) => {
  await pool.query('UPDATE shelters SET status = ? WHERE id = ?', [status, id]);
  const [rows] = await pool.query(
    'SELECT id, name, city, status, is_verified FROM shelters WHERE id = ? LIMIT 1',
    [id]
  );
  if (!rows[0]) return null;
  return { ...rows[0], is_verified: Boolean(rows[0].is_verified) };
};

module.exports = {
  getPlatformStats,
  listUsers,
  findUserById,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  listLostFound,
  listClaims,
  listAdoptions,
  deleteAdoptionRequest,
  listMarketplace,
  listRescues,
  listShelters,
  setShelterVerification,
  setShelterStatus,
};
