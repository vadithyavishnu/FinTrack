const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const User = require('../models/User');
const Payment = require('../models/Payment');
const calculateFinance = require('../utils/calculateFinance');

exports.createUser = async (req, res) => {
  try {
    const { username, email, password, role, fullName, phone, address, monthlyRent, currentBill, maintenance } = req.body;

    // Role restrictions
    if (req.user.role === 'owner' && role !== 'viewer') {
      return res.status(403).json({ success: false, message: 'Owners can only create viewers' });
    }
    if (req.user.role === 'viewer') {
      return res.status(403).json({ success: false, message: 'Viewers cannot create users' });
    }

    const exists = await User.findOne({ where: { [Op.or]: [{ username }, { email }] } });
    if (exists) return res.status(400).json({ success: false, message: 'Username or email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      username, email, password: hashed, role: role || 'viewer',
      fullName, phone, address, monthlyRent: monthlyRent || 0,
      currentBill: currentBill || 0, maintenance: maintenance || 0,
      createdBy: req.user.id,
    });

    const userData = user.toJSON();
    delete userData.password;
    res.status(201).json({ success: true, message: 'User created', user: userData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    const where = {};

    if (req.user.role === 'owner') {
      where.createdBy = req.user.id;
      where.role = 'viewer';
    } else if (req.user.role === 'admin') {
      if (role) where.role = role;
    }

    if (search) {
      where[Op.or] = [
        { username: { [Op.like]: `%${search}%` } },
        { fullName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { rows: users, count: total } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({ success: true, users, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (req.user.role === 'owner' && user.createdBy !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Get current month payments
    const now = new Date();
    const payments = await Payment.findAll({ where: { userId: user.id, month: now.getMonth() + 1, year: now.getFullYear() } });
    const finance = calculateFinance(user, payments);

    res.json({ success: true, user, finance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (req.user.role === 'owner' && user.createdBy !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const allowed = ['fullName', 'phone', 'address', 'isActive', 'monthlyRent', 'currentBill', 'maintenance', 'email'];
    allowed.forEach(field => { if (req.body[field] !== undefined) user[field] = req.body[field]; });
    await user.save();

    const userData = user.toJSON();
    delete userData.password;
    res.json({ success: true, message: 'User updated', user: userData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Only admin can delete users' });
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot delete admin' });
    await user.destroy();
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
