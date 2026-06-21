const Expense = require('../models/Expense');
const { Op } = require('sequelize');

exports.addExpense = async (req, res) => {
  try {
    const { title, amount, category, date, description } = req.body;
    const expense = await Expense.create({
      ownerId: req.user.id, title, amount,
      category: category || 'other', date: date || new Date(), description,
    });

    res.status(201).json({ success: true, message: 'Expense added', expense });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getExpenses = async (req, res) => {
  try {
    const { category, startDate, endDate, page = 1, limit = 10 } = req.query;
    const where = req.user.role === 'admin' ? {} : { ownerId: req.user.id };
    if (category) where.category = category;
    if (startDate && endDate) where.date = { [Op.between]: [startDate, endDate] };

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { rows: expenses, count: total } = await Expense.findAndCountAll({
      where, limit: parseInt(limit), offset, order: [['date', 'DESC']],
    });

    res.json({ success: true, expenses, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? { id: req.params.id } : { id: req.params.id, ownerId: req.user.id };
    const expense = await Expense.findOne({ where });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    await expense.destroy();
    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
