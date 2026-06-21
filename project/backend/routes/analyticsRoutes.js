const express = require('express');
const router = express.Router();
const { getAnalytics, getDashboardStats } = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);
router.use(roleMiddleware('admin', 'owner'));

router.get('/', getAnalytics);
router.get('/dashboard', getDashboardStats);

module.exports = router;
