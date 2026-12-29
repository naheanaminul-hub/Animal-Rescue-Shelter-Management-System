const express = require('express');
const aiMatchingController = require('./aiMatching.controller');
const { validatePositiveIntParam } = require('../../middlewares/validate.middleware');

const router = express.Router();

router.get('/health', aiMatchingController.checkAiHealth);
router.get(
  '/lost-found/:postId',
  validatePositiveIntParam('postId'),
  aiMatchingController.findMatchesForPost
);

module.exports = router;
