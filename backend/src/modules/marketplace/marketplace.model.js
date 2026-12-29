const { pool } = require('../../config/db');

const LISTING_SELECT = `
  SELECT
    m.id,
    m.seller_id,
    m.title,
    m.category,
    m.species,
    m.breed,
    m.age_label,
    m.gender,
    m.vaccinated,
    m.price,
    m.negotiable,
    m.location,
    m.city,
    m.contact_phone,
    m.description,
    m.image_url,
    m.image_public_id,
    m.status,
    m.created_at,
    m.updated_at,
    u.name AS seller_name,
    u.email AS seller_email,
    u.phone AS seller_phone,
    u.avatar_url AS seller_avatar,
    u.role AS seller_role
  FROM marketplace_listings m
  INNER JOIN users u ON m.seller_id = u.id
`;

const SORT_SQL = {
  newest: "CASE m.status WHEN 'active' THEN 1 WHEN 'sold' THEN 2 WHEN 'inactive' THEN 3 ELSE 4 END, m.created_at DESC",
  price_asc: 'm.price ASC, m.created_at DESC',
  price_desc: 'm.price DESC, m.created_at DESC',
};

const listListings = async ({
  search,
  category,
  species,
  minPrice,
  maxPrice,
  location,
  status,
  sort = 'newest',
  sellerId = null,
  includeInactive = false,
  page = 1,
  limit = 9,
} = {}) => {
  const conditions = [];
  const params = [];

  if (category && ['pet', 'food', 'accessories', 'medicine', 'other'].includes(category)) {
    conditions.push('m.category = ?');
    params.push(category);
  }

  if (species && species !== 'all') {
    conditions.push('LOWER(m.species) = LOWER(?)');
    params.push(species);
  }

  if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    conditions.push('m.price >= ?');
    params.push(Number(minPrice));
  }

  if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    conditions.push('m.price <= ?');
    params.push(Number(maxPrice));
  }

  if (location && location.trim()) {
    const loc = `%${location.trim()}%`;
    conditions.push('(m.location LIKE ? OR m.city LIKE ?)');
    params.push(loc, loc);
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      '(m.title LIKE ? OR m.breed LIKE ? OR m.species LIKE ? OR m.location LIKE ? OR m.city LIKE ? OR m.description LIKE ?)'
    );
    params.push(term, term, term, term, term, term);
  }

  if (sellerId) {
    conditions.push('m.seller_id = ?');
    params.push(sellerId);
  }

  if (status && ['active', 'sold', 'inactive'].includes(status)) {
    if (status === 'inactive' && !includeInactive) {
      conditions.push("m.status = 'active'");
    } else {
      conditions.push('m.status = ?');
      params.push(status);
    }
  } else if (!includeInactive) {
    conditions.push("m.status != 'inactive'");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy = SORT_SQL[sort] || SORT_SQL.newest;
  const safeLimit = Math.min(Math.max(Number(limit) || 9, 1), 50);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM marketplace_listings m ${whereClause}`,
    params
  );

  const [listings] = await pool.query(
    `${LISTING_SELECT}
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const [[stats]] = await pool.query(`
    SELECT
      COUNT(*) AS total_listings,
      SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_listings,
      SUM(CASE WHEN status = 'sold' THEN 1 ELSE 0 END) AS sold_listings,
      SUM(CASE WHEN category = 'pet' AND status = 'active' THEN 1 ELSE 0 END) AS active_pets
    FROM marketplace_listings
  `);

  const total = Number(countRow?.total || 0);

  return {
    listings,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
    stats: {
      totalListings: Number(stats?.total_listings || 0),
      activeListings: Number(stats?.active_listings || 0),
      soldListings: Number(stats?.sold_listings || 0),
      activePets: Number(stats?.active_pets || 0),
    },
  };
};

const findListingById = async (id) => {
  const [rows] = await pool.query(`${LISTING_SELECT} WHERE m.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const createListing = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO marketplace_listings (
      seller_id, title, category, species, breed, age_label, gender,
      vaccinated, price, negotiable, location, city, contact_phone,
      description, image_url, image_public_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
    [
      data.seller_id,
      data.title,
      data.category,
      data.species,
      data.breed,
      data.age_label,
      data.gender,
      data.vaccinated ? 1 : 0,
      data.price,
      data.negotiable ? 1 : 0,
      data.location,
      data.city,
      data.contact_phone,
      data.description,
      data.image_url,
      data.image_public_id,
    ]
  );
  return findListingById(result.insertId);
};

const updateListing = async (id, data) => {
  await pool.query(
    `UPDATE marketplace_listings
     SET title = ?,
         category = ?,
         species = ?,
         breed = ?,
         age_label = ?,
         gender = ?,
         vaccinated = ?,
         price = ?,
         negotiable = ?,
         location = ?,
         city = ?,
         contact_phone = ?,
         description = ?,
         image_url = ?,
         image_public_id = ?,
         status = ?
     WHERE id = ?`,
    [
      data.title,
      data.category,
      data.species,
      data.breed,
      data.age_label,
      data.gender,
      data.vaccinated ? 1 : 0,
      data.price,
      data.negotiable ? 1 : 0,
      data.location,
      data.city,
      data.contact_phone,
      data.description,
      data.image_url,
      data.image_public_id,
      data.status,
      id,
    ]
  );
  return findListingById(id);
};

const updateListingStatus = async (id, status) => {
  await pool.query('UPDATE marketplace_listings SET status = ? WHERE id = ?', [status, id]);
  return findListingById(id);
};

const deleteListing = async (id) => {
  await pool.query('DELETE FROM marketplace_listings WHERE id = ?', [id]);
};

module.exports = {
  listListings,
  findListingById,
  createListing,
  updateListing,
  updateListingStatus,
  deleteListing,
};
