const express = require('express');
const router = express.Router();
const { getTransactions } = require('../controllers/transactionController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware);
router.use(roleMiddleware('admin', 'owner'));

router.get('/', getTransactions);

module.exports = router;
