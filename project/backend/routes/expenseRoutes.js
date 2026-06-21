const express = require('express');
const router = express.Router();
const { addExpense, getExpenses, deleteExpense } = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { addExpense: validateAddExpense } = require('../middleware/validate');

router.use(authMiddleware);
router.use(roleMiddleware('admin', 'owner'));

router.post('/', validateAddExpense, addExpense);
router.get('/', getExpenses);
router.delete('/:id', deleteExpense);

module.exports = router;
