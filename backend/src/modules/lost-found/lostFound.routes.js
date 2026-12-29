const express = require('express');
const lostFoundController = require('./lostFound.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');
const { uploadSingleImage } = require('../../middlewares/upload.middleware');
const { validatePositiveIntParam } = require('../../middlewares/validate.middleware');

const router = express.Router();

// Public browse & detail
router.get('/', lostFoundController.getPosts);
router.get('/mine', verifyToken, lostFoundController.getMyPosts);
router.get('/:id', validatePositiveIntParam('id'), lostFoundController.getPostById);

// Authenticated create, edit, status & delete
router.post(
  '/',
  verifyToken,
  uploadSingleImage('image', 'lost-found'),
  lostFoundController.createPost
);
router.put(
  '/:id',
  verifyToken,
  validatePositiveIntParam('id'),
  uploadSingleImage('image', 'lost-found'),
  lostFoundController.updatePost
);
router.patch('/:id/status', verifyToken, validatePositiveIntParam('id'), lostFoundController.updatePostStatus);
router.delete('/:id', verifyToken, validatePositiveIntParam('id'), lostFoundController.deletePost);

module.exports = router;
