const express = require('express');
const router = express.Router();
const { createUser, getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { createUser: validateCreateUser, updateUser: validateUpdateUser } = require('../middleware/validate');

router.use(authMiddleware);

router.post('/', roleMiddleware('admin', 'owner'), validateCreateUser, createUser);
router.get('/', roleMiddleware('admin', 'owner'), getAllUsers);
router.get('/:id', roleMiddleware('admin', 'owner'), getUserById);
router.put('/:id', roleMiddleware('admin', 'owner'), validateUpdateUser, updateUser);
router.delete('/:id', roleMiddleware('admin'), deleteUser);

module.exports = router;
