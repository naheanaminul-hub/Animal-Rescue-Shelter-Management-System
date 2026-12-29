const express = require('express');
const marketplaceController = require('./marketplace.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');
const { uploadSingleImage } = require('../../middlewares/upload.middleware');

const router = express.Router();

// Public browse & detail
router.get('/', marketplaceController.getListings);
router.get('/mine', verifyToken, marketplaceController.getMyListings);
router.get('/:id', marketplaceController.getListingById);

// Authenticated seller & admin CRUD
router.post(
  '/',
  verifyToken,
  uploadSingleImage('image', 'marketplace'),
  marketplaceController.createListing
);
router.put(
  '/:id',
  verifyToken,
  uploadSingleImage('image', 'marketplace'),
  marketplaceController.updateListing
);
router.patch('/:id/status', verifyToken, marketplaceController.updateListingStatus);
router.delete('/:id', verifyToken, marketplaceController.deleteListing);

module.exports = router;
