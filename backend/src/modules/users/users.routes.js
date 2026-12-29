const express = require('express');
const usersController = require('./users.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');

const router = express.Router();

router.use(verifyToken);

router.get('/profile', usersController.getProfile);
router.put('/profile', usersController.updateProfile);
router.put('/password', usersController.changePassword);

module.exports = router;
