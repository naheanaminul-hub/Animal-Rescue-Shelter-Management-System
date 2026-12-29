const express = require('express');
const claimsController = require('./claims.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');
const { uploadSingleImage } = require('../../middlewares/upload.middleware');

const router = express.Router();

router.use(verifyToken);

router.get('/', claimsController.getClaims);
router.get('/post/:postId', claimsController.getPostClaims);
router.post(
  '/',
  uploadSingleImage('proof_image', 'claims'),
  claimsController.submitClaim
);
router.patch('/:id/review', claimsController.reviewClaim);
router.delete('/:id', claimsController.deleteClaim);

module.exports = router;
