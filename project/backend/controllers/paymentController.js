const Payment = require('../models/Payment');
const User = require('../models/User');
const calculateFinance = require('../utils/calculateFinance');
const { Op } = require('sequelize');

exports.addPayment = async (req, res) => {
  try {
    const { userId, amount, type, status, month, year, paidOn, notes, reference } = req.body;

    const viewer = await User.findByPk(userId);
    if (!viewer) return res.status(404).json({ success: false, message: 'Viewer not found' });

    const payment = await Payment.create({
      userId, ownerId: req.user.id, amount, type: type || 'rent',
      status: status || 'paid', month, year, paidOn: paidOn || new Date(),
      notes, reference,
    });

    res.status(201).json({ success: true, message: 'Payment added', payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addBulkPayments = async (req, res) => {
  try {
    const { payments } = req.body;
    if (!Array.isArray(payments) || payments.length === 0) {
      return res.status(400).json({ success: false, message: 'Payments array is required' });
    }

    const results = [];
    for (const p of payments) {
      const { userId, amount, type, status, month, year, notes } = p;
      const viewer = await User.findByPk(userId);
      if (!viewer) continue;

      const payment = await Payment.create({
        userId, ownerId: req.user.id, amount, type: type || 'rent',
        status: status || 'paid', month, year, paidOn: new Date(), notes,
      });

      results.push(payment);
    }

    res.status(201).json({ success: true, message: `${results.length} payments recorded`, count: results.length, payments: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPayments = async (req, res) => {
  try {
    const { userId, month, year, status, page = 1, limit = 10 } = req.query;
    const where = {};

    if (req.user.role === 'viewer') {
      where.userId = req.user.id;
    } else if (req.user.role === 'owner') {
      where.ownerId = req.user.id;
      if (userId) where.userId = userId;
    } else {
      if (userId) where.userId = userId;
    }

    if (month) where.month = month;
    if (year) where.year = year;
    if (status) where.status = status;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { rows: payments, count: total } = await Payment.findAndCountAll({
      where, limit: parseInt(limit), offset,
      order: [['createdAt', 'DESC']],
      include: [{ model: User, as: 'payer', attributes: ['id', 'username', 'fullName'] }],
    });

    res.json({ success: true, payments, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getViewerFinance = async (req, res) => {
  try {
    const viewerId = req.user.role === 'viewer' ? req.user.id : req.params.viewerId;
    const viewer = await User.findByPk(viewerId, { attributes: { exclude: ['password'] } });
    if (!viewer) return res.status(404).json({ success: false, message: 'Viewer not found' });

    const now = new Date();
    const payments = await Payment.findAll({
      where: { userId: viewerId, month: now.getMonth() + 1, year: now.getFullYear() }
    });

    const finance = calculateFinance(viewer, payments);
    res.json({ success: true, viewer, finance, payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
