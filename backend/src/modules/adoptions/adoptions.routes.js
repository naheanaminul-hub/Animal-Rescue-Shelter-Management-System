const express = require('express');
const adoptionsController = require('./adoptions.controller');
const { verifyToken, authorizeRoles } = require('../../middlewares/auth.middleware');
const { uploadSingleImage } = require('../../middlewares/upload.middleware');

const router = express.Router();

const STAFF_ROLES = ['admin', 'shelter_staff'];

// Public gallery & animal profile
router.get('/animals', adoptionsController.getAnimals);
router.get(
  '/animals/manage',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  adoptionsController.getManagedAnimals
);
router.get('/animals/:id', adoptionsController.getAnimalById);
router.get('/animals/:id/my-request', verifyToken, adoptionsController.getMyRequestForAnimal);

// Shelter staff & admin animal management
router.post(
  '/animals',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  uploadSingleImage('image', 'adoptions'),
  adoptionsController.createAnimal
);
router.put(
  '/animals/:id',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  uploadSingleImage('image', 'adoptions'),
  adoptionsController.updateAnimal
);
router.delete(
  '/animals/:id',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  adoptionsController.deleteAnimal
);

// Adoption applications
router.post('/requests', verifyToken, adoptionsController.submitRequest);
router.get('/requests/mine', verifyToken, adoptionsController.getMyRequests);
router.get(
  '/requests',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  adoptionsController.getManageRequests
);
router.patch('/requests/:id/cancel', verifyToken, adoptionsController.cancelRequest);
router.patch(
  '/requests/:id/review',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  adoptionsController.reviewRequest
);

module.exports = router;
