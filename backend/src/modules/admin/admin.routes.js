const express = require('express');
const adminController = require('./admin.controller');
const { verifyToken, authorizeRoles } = require('../../middlewares/auth.middleware');

const router = express.Router();

// Strictly restricted to ADMIN users
router.use(verifyToken, authorizeRoles('admin'));

// KPI Summary
router.get('/stats', adminController.getStats);

// Users Management
router.get('/users', adminController.getUsers);
router.patch('/users/:id/role', adminController.updateUserRole);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.delete('/users/:id', adminController.deleteUser);

// Lost & Found Moderation
router.get('/lost-found', adminController.getLostFound);
router.patch('/lost-found/:id/status', adminController.updateLostFoundStatus);
router.delete('/lost-found/:id', adminController.deleteLostFound);

// Ownership Claims Moderation
router.get('/claims', adminController.getClaims);
router.patch('/claims/:id/review', adminController.reviewClaim);
router.delete('/claims/:id', adminController.deleteClaim);

// Adoption Requests Moderation
router.get('/adoptions', adminController.getAdoptions);
router.patch('/adoptions/:id/review', adminController.reviewAdoption);
router.delete('/adoptions/:id', adminController.deleteAdoption);

// Marketplace Moderation
router.get('/marketplace', adminController.getMarketplace);
router.patch('/marketplace/:id/status', adminController.updateMarketplaceStatus);
router.delete('/marketplace/:id', adminController.deleteMarketplace);

// Rescues Moderation
router.get('/rescues', adminController.getRescues);
router.patch('/rescues/:id/status', adminController.updateRescueStatus);
router.delete('/rescues/:id', adminController.deleteRescue);

// Shelters Moderation & Verification
router.get('/shelters', adminController.getShelters);
router.patch('/shelters/:id/verify', adminController.verifyShelter);
router.patch('/shelters/:id/status', adminController.updateShelterStatus);
router.delete('/shelters/:id', adminController.deleteShelter);

module.exports = router;
