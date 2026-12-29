const express = require('express');
const rescuesController = require('./rescues.controller');
const { verifyToken, authorizeRoles } = require('../../middlewares/auth.middleware');
const { uploadSingleImage } = require('../../middlewares/upload.middleware');

const router = express.Router();

const RESPONDER_ROLES = ['volunteer', 'shelter_staff', 'admin'];
const DISPATCH_MANAGER_ROLES = ['shelter_staff', 'admin'];

router.use(verifyToken);

// Reporter endpoints (all authenticated users)
router.post('/', uploadSingleImage('image', 'rescues'), rescuesController.submitRescue);
router.get('/mine', rescuesController.getMyRescues);

// Responder & Dispatch Operations endpoints
router.get('/', authorizeRoles(...RESPONDER_ROLES), rescuesController.getRescueBoard);
router.get(
  '/responders',
  authorizeRoles(...DISPATCH_MANAGER_ROLES),
  rescuesController.getResponders
);

router.get('/:id', rescuesController.getRescueById);
router.patch(
  '/:id/assign',
  authorizeRoles(...RESPONDER_ROLES),
  rescuesController.assignRescue
);
router.patch(
  '/:id/status',
  authorizeRoles(...RESPONDER_ROLES),
  rescuesController.updateStatus
);
router.delete('/:id', rescuesController.deleteRescue);

module.exports = router;
