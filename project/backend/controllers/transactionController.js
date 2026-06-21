const { Op } = require('sequelize');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const User = require('../models/User');

exports.getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 10, startDate, endDate, type } = req.query;
    const ownerId = req.user.role === 'owner' ? req.user.id : null;

    const paymentWhere = {};
    const expenseWhere = {};
    if (ownerId) {
      paymentWhere.ownerId = ownerId;
      expenseWhere.ownerId = ownerId;
    }
    if (startDate) {
      paymentWhere.paidOn = { ...paymentWhere.paidOn, [Op.gte]: new Date(startDate) };
      expenseWhere.date = { ...expenseWhere.date, [Op.gte]: startDate };
    }
    if (endDate) {
      paymentWhere.paidOn = { ...paymentWhere.paidOn, [Op.lte]: new Date(endDate) };
      expenseWhere.date = { ...expenseWhere.date, [Op.lte]: endDate };
    }

    const payments = await Payment.findAll({
      where: paymentWhere,
      include: [{ model: User, as: 'payer', attributes: ['id', 'username', 'fullName'] }],
      raw: true,
      nest: true,
    });

    const expenses = await Expense.findAll({
      where: expenseWhere,
      raw: true,
    });

    let transactions = [
      ...payments.map(p => ({
        id: `pay_${p.id}`,
        type: 'income',
        amount: parseFloat(p.amount),
        description: `${p.type} payment from ${p.payer?.fullName || p.payer?.username || 'Unknown'}`,
        category: p.type,
        date: p.paidOn ? new Date(p.paidOn).toISOString().split('T')[0] : '',
        referenceId: p.id,
        referenceType: 'payment',
        createdAt: p.createdAt,
        payerName: p.payer?.fullName || p.payer?.username || '',
        status: p.status,
      })),
      ...expenses.map(e => ({
        id: `exp_${e.id}`,
        type: 'expense',
        amount: parseFloat(e.amount),
        description: e.title,
        category: e.category,
        date: e.date,
        referenceId: e.id,
        referenceType: 'expense',
        createdAt: e.createdAt,
        payerName: '',
        status: 'paid',
      })),
    ];

    if (type) {
      transactions = transactions.filter(t => t.type === type);
    }

    transactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = transactions.length;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const paged = transactions.slice(offset, offset + parseInt(limit));

    res.json({
      success: true,
      transactions: paged,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
