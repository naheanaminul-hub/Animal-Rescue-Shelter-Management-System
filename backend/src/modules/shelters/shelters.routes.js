const express = require('express');
const sheltersController = require('./shelters.controller');
const { verifyToken, authorizeRoles } = require('../../middlewares/auth.middleware');
const { uploadSingleImage } = require('../../middlewares/upload.middleware');

const router = express.Router();
const STAFF_ROLES = ['admin', 'shelter_staff'];

// Public shelter overview & animal directory
router.get('/', sheltersController.getShelters);
router.get('/animals/directory', sheltersController.getShelterAnimalsDirectory);
router.get(
  '/linkable-rescues',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  sheltersController.getLinkableRescues
);
router.get('/:id', sheltersController.getShelterById);

// Shelter CRUD (staff & admin)
router.post('/', verifyToken, authorizeRoles(...STAFF_ROLES), sheltersController.createShelter);
router.put('/:id', verifyToken, authorizeRoles(...STAFF_ROLES), sheltersController.updateShelter);
router.delete('/:id', verifyToken, authorizeRoles(...STAFF_ROLES), sheltersController.deleteShelter);

// Sheltered animal intake CRUD (staff & admin)
router.post(
  '/animals',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  uploadSingleImage('image', 'shelters'),
  sheltersController.createShelterAnimal
);
router.put(
  '/animals/:id',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  uploadSingleImage('image', 'shelters'),
  sheltersController.updateShelterAnimal
);
router.delete(
  '/animals/:id',
  verifyToken,
  authorizeRoles(...STAFF_ROLES),
  sheltersController.deleteShelterAnimal
);

module.exports = router;
