const express = require('express');
const medicalController = require('./medical.controller');
const { verifyToken, authorizeRoles } = require('../../middlewares/auth.middleware');

const router = express.Router();
const STAFF_ROLES = ['admin', 'shelter_staff'];

router.use(verifyToken);

router.get('/', medicalController.getRecords);
router.get('/reminders', medicalController.getReminders);

router.post('/', authorizeRoles(...STAFF_ROLES), medicalController.createRecord);
router.put('/:id', authorizeRoles(...STAFF_ROLES), medicalController.updateRecord);
router.delete('/:id', authorizeRoles(...STAFF_ROLES), medicalController.deleteRecord);

module.exports = router;
