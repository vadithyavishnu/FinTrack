const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const createUser = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 4 }).withMessage('Password must be at least 4 characters'),
  body('role').optional().isIn(['admin', 'owner', 'viewer']).withMessage('Invalid role'),
  body('monthlyRent').optional().isFloat({ min: 0 }).withMessage('Monthly rent must be a positive number'),
  body('currentBill').optional().isFloat({ min: 0 }).withMessage('Current bill must be a positive number'),
  body('maintenance').optional().isFloat({ min: 0 }).withMessage('Maintenance must be a positive number'),
  handleValidation,
];

const updateUser = [
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('monthlyRent').optional().isFloat({ min: 0 }).withMessage('Monthly rent must be a positive number'),
  body('currentBill').optional().isFloat({ min: 0 }).withMessage('Current bill must be a positive number'),
  body('maintenance').optional().isFloat({ min: 0 }).withMessage('Maintenance must be a positive number'),
  handleValidation,
];

const addPayment = [
  body('userId').isInt({ min: 1 }).withMessage('Valid userId is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('type').optional().isIn(['rent', 'bill', 'maintenance', 'other']).withMessage('Invalid payment type'),
  body('status').optional().isIn(['paid', 'pending', 'partial']).withMessage('Invalid status'),
  body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
  body('year').isInt({ min: 1000, max: 9999 }).withMessage('Year must be a 4-digit number'),
  handleValidation,
];

const addExpense = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('category').optional().isIn(['maintenance', 'utilities', 'repairs', 'salary', 'purchase', 'other']).withMessage('Invalid expense category'),
  handleValidation,
];

module.exports = { createUser, updateUser, addPayment, addExpense };
