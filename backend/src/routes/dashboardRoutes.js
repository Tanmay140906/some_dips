const express = require('express');
const router = express.Router();
const { getDashboardStats, getMyEvents } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { allowRoles } = require('../middleware/roleMiddleware');

// GET /api/dashboard/stats
router.get('/stats', protect, allowRoles('admin', 'club_member'), getDashboardStats);

// GET /api/dashboard/my-events
router.get('/my-events', protect, allowRoles('admin', 'club_member'), getMyEvents);

module.exports = router;
