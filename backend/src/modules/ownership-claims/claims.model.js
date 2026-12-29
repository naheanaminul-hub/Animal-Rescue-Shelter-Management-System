const { pool } = require('../../config/db');

const CLAIM_SELECT = `
  SELECT
    c.id,
    c.post_id,
    c.claimant_id,
    c.proof_description,
    c.identifying_marks,
    c.contact_phone,
    c.proof_image_url,
    c.proof_image_public_id,
    c.status,
    c.reviewer_id,
    c.reviewer_notes,
    c.reviewed_at,
    c.created_at,
    c.updated_at,
    p.title AS post_title,
    p.post_type,
    p.pet_name,
    p.species,
    p.breed,
    p.location AS post_location,
    p.city AS post_city,
    p.image_url AS post_image_url,
    p.status AS post_status,
    p.user_id AS post_owner_id,
    owner.name AS post_owner_name,
    owner.email AS post_owner_email,
    claimant.name AS claimant_name,
    claimant.email AS claimant_email,
    claimant.phone AS claimant_profile_phone,
    claimant.avatar_url AS claimant_avatar,
    reviewer.name AS reviewer_name
  FROM ownership_claims c
  INNER JOIN lost_found_posts p ON c.post_id = p.id
  INNER JOIN users owner ON p.user_id = owner.id
  INNER JOIN users claimant ON c.claimant_id = claimant.id
  LEFT JOIN users reviewer ON c.reviewer_id = reviewer.id
`;

const findClaimById = async (id) => {
  const [rows] = await pool.query(`${CLAIM_SELECT} WHERE c.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
};

const findExistingPendingClaim = async (postId, claimantId) => {
  const [rows] = await pool.query(
    `SELECT id FROM ownership_claims
     WHERE post_id = ? AND claimant_id = ? AND status = 'pending'
     LIMIT 1`,
    [postId, claimantId]
  );
  return rows[0] || null;
};

const createClaim = async (data) => {
  const [result] = await pool.query(
    `INSERT INTO ownership_claims (
      post_id, claimant_id, proof_description, identifying_marks,
      contact_phone, proof_image_url, proof_image_public_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [
      data.post_id,
      data.claimant_id,
      data.proof_description,
      data.identifying_marks,
      data.contact_phone,
      data.proof_image_url,
      data.proof_image_public_id,
    ]
  );
  return findClaimById(result.insertId);
};

const listClaims = async ({ userId, role, scope = 'received', status = 'all' }) => {
  const conditions = [];
  const params = [];

  if (scope === 'submitted') {
    conditions.push('c.claimant_id = ?');
    params.push(userId);
  } else if (scope === 'all' && role === 'admin') {
    // Admin sees all claims across the platform
  } else {
    // Default 'received': claims on posts owned by this user (or all for admin)
    if (role !== 'admin') {
      conditions.push('p.user_id = ?');
      params.push(userId);
    }
  }

  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    conditions.push('c.status = ?');
    params.push(status);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [claims] = await pool.query(
    `${CLAIM_SELECT}
     ${whereClause}
     ORDER BY CASE c.status WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 WHEN 'rejected' THEN 3 ELSE 4 END, c.created_at DESC`,
    params
  );

  // Summary counts for the user's dashboard KPIs
  const receivedCondition = role === 'admin' ? '1=1' : 'p.user_id = ?';
  const receivedParams = role === 'admin' ? [] : [userId];

  const [[receivedStats]] = await pool.query(
    `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN c.status = 'pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN c.status = 'approved' THEN 1 ELSE 0 END) AS approved,
      SUM(CASE WHEN c.status = 'rejected' THEN 1 ELSE 0 END) AS rejected
     FROM ownership_claims c
     INNER JOIN lost_found_posts p ON c.post_id = p.id
     WHERE ${receivedCondition}`,
    receivedParams
  );

  const [[submittedStats]] = await pool.query(
    `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
      SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
     FROM ownership_claims
     WHERE claimant_id = ?`,
    [userId]
  );

  return {
    claims,
    summary: {
      received: {
        total: Number(receivedStats?.total || 0),
        pending: Number(receivedStats?.pending || 0),
        approved: Number(receivedStats?.approved || 0),
        rejected: Number(receivedStats?.rejected || 0),
      },
      submitted: {
        total: Number(submittedStats?.total || 0),
        pending: Number(submittedStats?.pending || 0),
        approved: Number(submittedStats?.approved || 0),
        rejected: Number(submittedStats?.rejected || 0),
      },
    },
  };
};

const listClaimsByPost = async (postId, { onlyClaimantId = null } = {}) => {
  const conditions = ['c.post_id = ?'];
  const params = [postId];

  if (onlyClaimantId) {
    conditions.push('c.claimant_id = ?');
    params.push(onlyClaimantId);
  }

  const [claims] = await pool.query(
    `${CLAIM_SELECT}
     WHERE ${conditions.join(' AND ')}
     ORDER BY c.created_at DESC`,
    params
  );
  return claims;
};

const reviewClaim = async (claimId, { status, reviewerId, reviewerNotes }) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [[existing]] = await connection.query(
      'SELECT id, post_id, status FROM ownership_claims WHERE id = ? FOR UPDATE',
      [claimId]
    );

    if (!existing) {
      await connection.rollback();
      return { error: 'Ownership claim not found.', statusCode: 404 };
    }

    if (existing.status !== 'pending') {
      await connection.rollback();
      return { error: `This claim has already been ${existing.status}.`, statusCode: 400 };
    }

    await connection.query(
      `UPDATE ownership_claims
       SET status = ?, reviewer_id = ?, reviewer_notes = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [status, reviewerId, reviewerNotes, claimId]
    );

    if (status === 'approved') {
      // Automatically mark the associated lost/found post as resolved (reunited)
      await connection.query(
        "UPDATE lost_found_posts SET status = 'resolved' WHERE id = ?",
        [existing.post_id]
      );

      // Automatically close any other pending claims on the same post
      await connection.query(
        `UPDATE ownership_claims
         SET status = 'rejected',
             reviewer_id = ?,
             reviewer_notes = 'Another ownership claim was verified and approved for this pet.',
             reviewed_at = NOW()
         WHERE post_id = ? AND id != ? AND status = 'pending'`,
        [reviewerId, existing.post_id, claimId]
      );
    }

    await connection.commit();
    const updatedClaim = await findClaimById(claimId);
    return { claim: updatedClaim };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const deleteClaim = async (id) => {
  await pool.query('DELETE FROM ownership_claims WHERE id = ?', [id]);
};

module.exports = {
  findClaimById,
  findExistingPendingClaim,
  createClaim,
  listClaims,
  listClaimsByPost,
  reviewClaim,
  deleteClaim,
};
