const { pool } = require('../../config/db');

const POST_SELECT = `
  SELECT
    p.id,
    p.user_id,
    p.post_type,
    p.title,
    p.pet_name,
    p.species,
    p.breed,
    p.color,
    p.gender,
    p.age_estimate,
    p.location,
    p.city,
    DATE_FORMAT(p.event_date, '%Y-%m-%d') AS event_date,
    p.description,
    p.contact_phone,
    p.reward,
    p.image_url,
    p.image_public_id,
    p.status,
    p.created_at,
    p.updated_at,
    u.name AS reporter_name,
    u.email AS reporter_email,
    u.phone AS reporter_phone,
    u.avatar_url AS reporter_avatar,
    u.role AS reporter_role
  FROM lost_found_posts p
  INNER JOIN users u ON p.user_id = u.id
`;

const listPosts = async ({
  type,
  species,
  location,
  status,
  search,
  userId,
  page = 1,
  limit = 12,
} = {}) => {
  const conditions = [];
  const params = [];

  if (type && ['lost', 'found'].includes(type)) {
    conditions.push('p.post_type = ?');
    params.push(type);
  }

  if (species && species !== 'all') {
    conditions.push('LOWER(p.species) = LOWER(?)');
    params.push(species);
  }

  if (status && ['active', 'resolved'].includes(status)) {
    conditions.push('p.status = ?');
    params.push(status);
  }

  if (location && location.trim()) {
    const locTerm = `%${location.trim()}%`;
    conditions.push('(p.location LIKE ? OR p.city LIKE ?)');
    params.push(locTerm, locTerm);
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push(
      '(p.title LIKE ? OR p.pet_name LIKE ? OR p.breed LIKE ? OR p.color LIKE ? OR p.location LIKE ? OR p.description LIKE ?)'
    );
    params.push(term, term, term, term, term, term);
  }

  if (userId) {
    conditions.push('p.user_id = ?');
    params.push(userId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM lost_found_posts p ${whereClause}`,
    params
  );

  const [posts] = await pool.query(
    `${POST_SELECT}
     ${whereClause}
     ORDER BY p.status ASC, p.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const [[stats]] = await pool.query(`
    SELECT
      COUNT(*) AS total_posts,
      SUM(CASE WHEN post_type = 'lost' AND status = 'active' THEN 1 ELSE 0 END) AS active_lost,
      SUM(CASE WHEN post_type = 'found' AND status = 'active' THEN 1 ELSE 0 END) AS active_found,
      SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved_posts
    FROM lost_found_posts
  `);

  const total = Number(countRow?.total || 0);

  return {
    posts,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
    stats: {
      totalPosts: Number(stats?.total_posts || 0),
      activeLost: Number(stats?.active_lost || 0),
      activeFound: Number(stats?.active_found || 0),
      resolvedPosts: Number(stats?.resolved_posts || 0),
    },
  };
};

const findPostById = async (id) => {
  const [rows] = await pool.query(`${POST_SELECT} WHERE p.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const createPost = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO lost_found_posts (
      user_id, post_type, title, pet_name, species, breed, color,
      gender, age_estimate, location, city, event_date, description,
      contact_phone, reward, image_url, image_public_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
    [
      data.user_id,
      data.post_type,
      data.title,
      data.pet_name,
      data.species,
      data.breed,
      data.color,
      data.gender,
      data.age_estimate,
      data.location,
      data.city,
      data.event_date,
      data.description,
      data.contact_phone,
      data.reward,
      data.image_url,
      data.image_public_id,
    ]
  );
  return findPostById(result.insertId);
};

const updatePost = async (id, data) => {
  await pool.query(
    `UPDATE lost_found_posts
     SET post_type = ?,
         title = ?,
         pet_name = ?,
         species = ?,
         breed = ?,
         color = ?,
         gender = ?,
         age_estimate = ?,
         location = ?,
         city = ?,
         event_date = ?,
         description = ?,
         contact_phone = ?,
         reward = ?,
         image_url = ?,
         image_public_id = ?
     WHERE id = ?`,
    [
      data.post_type,
      data.title,
      data.pet_name,
      data.species,
      data.breed,
      data.color,
      data.gender,
      data.age_estimate,
      data.location,
      data.city,
      data.event_date,
      data.description,
      data.contact_phone,
      data.reward,
      data.image_url,
      data.image_public_id,
      id,
    ]
  );
  return findPostById(id);
};

const updatePostStatus = async (id, status) => {
  await pool.query('UPDATE lost_found_posts SET status = ? WHERE id = ?', [status, id]);
  return findPostById(id);
};

const deletePost = async (id) => {
  await pool.query('DELETE FROM lost_found_posts WHERE id = ?', [id]);
};

module.exports = {
  listPosts,
  findPostById,
  createPost,
  updatePost,
  updatePostStatus,
  deletePost,
};
