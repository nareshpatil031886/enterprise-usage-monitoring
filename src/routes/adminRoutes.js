const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, isAdmin } = require('../middleware/authMiddleware');

// Protect all routes in this router
router.use(authenticateToken);
router.use(isAdmin);

router.get('/usage/summary', adminController.getSummary);
router.get('/usage/by-user', adminController.getUsageByUser);
router.get('/usage/by-feature', adminController.getUsageByFeature);

module.exports = router;
