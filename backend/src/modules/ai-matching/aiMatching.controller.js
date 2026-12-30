const axios = require('axios');
const { pool } = require('../../config/db');
const { sendSuccess, sendError } = require('../../utils/response');
const lostFoundModel = require('../lost-found/lostFound.model');

const getAiServiceBaseUrl = () => {
  return (process.env.AI_SERVICE_URL || 'http://localhost:8000').replace(/\/+$/, '');
};

const resolveImageUrlForAi = (imageUrl, req) => {
  if (!imageUrl || /^https?:\/\//i.test(imageUrl)) return imageUrl;
  const normalizedPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  const origin =
    req.get('origin') ||
    (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  return `${origin.replace(/\/+$/, '')}${normalizedPath}`;
};

const checkAiHealth = async (req, res) => {
  try {
    const response = await axios.get(`${getAiServiceBaseUrl()}/health`, { timeout: 5000 });
    return sendSuccess(res, response.data, 'AI matching service is online.');
  } catch (error) {
    return sendError(
      res,
      'AI image matching service is currently offline. Please ensure the Python OpenCV service is running.',
      503
    );
  }
};

const findMatchesForPost = async (req, res, next) => {
  try {
    const postId = Number(req.params.postId);
    if (!Number.isInteger(postId) || postId <= 0) {
      return sendError(res, 'Invalid report ID.', 400);
    }

    const targetPost = await lostFoundModel.findPostById(postId);
    if (!targetPost) {
      return sendError(res, 'Lost & found report not found.', 404);
    }

    if (!targetPost.image_url) {
      return sendError(
        res,
        'This report does not have a photo yet. Upload a clear photo to run AI visual matching.',
        400
      );
    }

    const oppositeType = targetPost.post_type === 'lost' ? 'found' : 'lost';
    const sameSpeciesOnly = req.query.sameSpecies !== 'false';
    const minScore = Number(req.query.minScore) || 15;
    const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 20);

    const conditions = [
      'p.post_type = ?',
      "p.status = 'active'",
      'p.id != ?',
      "p.image_url IS NOT NULL AND p.image_url != ''",
    ];
    const params = [oppositeType, postId];

    if (sameSpeciesOnly) {
      conditions.push('LOWER(p.species) = LOWER(?)');
      params.push(targetPost.species);
    }

    const [candidateRows] = await pool.query(
      `SELECT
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
        p.event_date,
        p.description,
        p.image_url,
        p.status,
        p.created_at,
        u.name AS reporter_name
       FROM lost_found_posts p
       INNER JOIN users u ON p.user_id = u.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY p.created_at DESC
       LIMIT 40`,
      params
    );

    if (candidateRows.length === 0) {
      return sendSuccess(
        res,
        {
          targetPost: {
            id: targetPost.id,
            title: targetPost.title,
            post_type: targetPost.post_type,
            species: targetPost.species,
            image_url: targetPost.image_url,
          },
          matches: [],
          meta: {
            oppositeType,
            sameSpeciesOnly,
            candidateCount: 0,
            analyzedCount: 0,
            skippedCount: 0,
            processingMs: 0,
          },
        },
        `No active ${oppositeType} reports with photos found to compare yet.`
      );
    }

    let aiResponse;
    try {
      aiResponse = await axios.post(
        `${getAiServiceBaseUrl()}/api/match`,
        {
          target_url: resolveImageUrlForAi(targetPost.image_url, req),
          candidates: candidateRows.map((row) => ({
            id: row.id,
            image_url: resolveImageUrlForAi(row.image_url, req),
          })),
          min_score: minScore,
          limit,
        },
        { timeout: 25000 }
      );
    } catch (aiErr) {
      if (aiErr.response?.data?.message) {
        return sendError(res, aiErr.response.data.message, aiErr.response.status || 502);
      }
      return sendError(
        res,
        'AI image matching service is currently unreachable. Please make sure the Python OpenCV service is running.',
        503
      );
    }

    const aiData = aiResponse.data || {};
    const candidateMap = new Map(candidateRows.map((row) => [row.id, row]));

    const enrichedMatches = (aiData.matches || [])
      .map((match) => {
        const post = candidateMap.get(match.id);
        if (!post) return null;
        return {
          ...post,
          similarity_score: match.similarity_score,
          orb_score: match.orb_score,
          color_score: match.color_score,
          structure_score: match.structure_score,
          confidence: match.confidence,
        };
      })
      .filter(Boolean);

    return sendSuccess(
      res,
      {
        targetPost: {
          id: targetPost.id,
          title: targetPost.title,
          post_type: targetPost.post_type,
          species: targetPost.species,
          image_url: targetPost.image_url,
        },
        matches: enrichedMatches,
        meta: {
          oppositeType,
          sameSpeciesOnly,
          candidateCount: candidateRows.length,
          analyzedCount: aiData.analyzed_count || 0,
          skippedCount: aiData.skipped_count || 0,
          processingMs: aiData.processing_ms || 0,
        },
      },
      `AI scan completed across ${aiData.analyzed_count || 0} candidate photo(s).`
    );
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  checkAiHealth,
  findMatchesForPost,
};
