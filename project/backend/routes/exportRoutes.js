const express = require('express');
const router = express.Router();
const { exportTransactions, exportPayments, exportExpenses } = require('../controllers/exportController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);
router.use(roleMiddleware('admin', 'owner'));

router.get('/transactions', exportTransactions);
router.get('/payments', exportPayments);
router.get('/expenses', exportExpenses);

module.exports = router;
