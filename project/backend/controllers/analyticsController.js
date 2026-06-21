const { Op, fn, col, literal } = require('sequelize');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const User = require('../models/User');

const getMonthlyRange = () => {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), 1);
  const start = new Date(now.getFullYear() - 1, now.getMonth(), 1);
  return { start, end, currentMonth: now.getMonth() + 1, currentYear: now.getFullYear() };
};

exports.getAnalytics = async (req, res) => {
  try {
    const { start, end, currentMonth, currentYear } = getMonthlyRange();
    const ownerFilter = req.user.role === 'owner' ? { ownerId: req.user.id } : {};
    const viewerFilter = req.user.role === 'owner' ? { createdBy: req.user.id } : {};

    const monthlyPayments = await Payment.findAll({
      attributes: [
        [fn('MONTH', col('paidOn')), 'month'],
        [fn('YEAR', col('paidOn')), 'year'],
        [fn('SUM', col('amount')), 'total'],
      ],
      where: {
        ...ownerFilter,
        status: { [Op.in]: ['paid', 'partial'] },
        paidOn: { [Op.between]: [start, end] },
      },
      group: [fn('YEAR', col('paidOn')), fn('MONTH', col('paidOn'))],
      raw: true,
    });

    const monthlyExpenses = await Expense.findAll({
      attributes: [
        [fn('MONTH', col('date')), 'month'],
        [fn('YEAR', col('date')), 'year'],
        [fn('SUM', col('amount')), 'total'],
      ],
      where: {
        ...ownerFilter,
        date: { [Op.between]: [start, end] },
      },
      group: [fn('YEAR', col('date')), fn('MONTH', col('date'))],
      raw: true,
    });

    const monthlyData = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(end.getFullYear(), end.getMonth() - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      const label = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      const income = monthlyPayments
        .filter(p => p.month == m && p.year == y)
        .reduce((s, p) => s + parseFloat(p.total), 0);
      const expense = monthlyExpenses
        .filter(e => e.month == m && e.year == y)
        .reduce((s, e) => s + parseFloat(e.total), 0);
      monthlyData.push({ month: label, income, expense, profit: income - expense });
    }

    const totalIncome = monthlyData.reduce((s, m) => s + m.income, 0);
    const totalExpense = monthlyData.reduce((s, m) => s + m.expense, 0);

    let userWhere = {};
    if (req.user.role === 'admin') {
      userWhere = {};
    } else if (req.user.role === 'owner') {
      userWhere = { createdBy: req.user.id };
    }

    const expenseByCategory = await Expense.findAll({
      attributes: ['category', [fn('SUM', col('amount')), 'total']],
      where: { ...ownerFilter },
      group: ['category'],
      raw: true,
    });

    const currentMonthPayments = await Payment.findAll({
      where: { ...ownerFilter, month: currentMonth, year: currentYear },
    });

    const viewers = await User.findAll({
      where: { role: 'viewer', ...viewerFilter },
      attributes: ['id', 'username', 'fullName', 'monthlyRent', 'currentBill', 'maintenance'],
      raw: true,
    });

    let pendingPayments = 0;
    let pendingAmount = 0;
    const pendingTrend = [];

    for (const viewer of viewers) {
      const viewerPayments = currentMonthPayments.filter(p => p.userId === viewer.id);
      const totalDue = parseFloat(viewer.monthlyRent || 0) + parseFloat(viewer.currentBill || 0) + parseFloat(viewer.maintenance || 0);
      const collected = viewerPayments
        .filter(p => p.status === 'paid' || p.status === 'partial')
        .reduce((s, p) => s + parseFloat(p.amount), 0);
      const pending = Math.max(0, totalDue - collected);
      if (pending > 0) {
        pendingPayments++;
        pendingAmount += pending;
        pendingTrend.push({
          viewerId: viewer.id,
          viewerName: viewer.fullName || viewer.username,
          pending,
          totalDue,
        });
      }
    }

    let totalUsers = 0;
    let totalOwners = 0;
    let totalCustomers = 0;
    if (req.user.role === 'admin') {
      totalUsers = await User.count();
      totalOwners = await User.count({ where: { role: 'owner' } });
      totalCustomers = await User.count({ where: { role: 'viewer' } });
    } else {
      const allViewers = await User.findAll({
        where: { role: 'viewer', ...viewerFilter },
        attributes: ['id'],
      });
      totalCustomers = allViewers.length;
    }

    const yoyData = [];

    res.json({
      success: true,
      monthlyData,
      summary: {
        totalIncome,
        totalExpense,
        profit: totalIncome - totalExpense,
        totalUsers,
        pendingPayments,
        pendingAmount,
      },
      expenseByCategory: expenseByCategory.map(e => ({
        category: e.category,
        amount: parseFloat(e.total),
      })),
      yoyData,
      pendingTrend,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const ownerFilter = req.user.role === 'owner' ? { ownerId: req.user.id } : {};
    const viewerFilter = req.user.role === 'owner' ? { createdBy: req.user.id } : {};

    const thisMonthPayments = await Payment.findAll({
      where: { ...ownerFilter, month: currentMonth, year: currentYear, status: { [Op.in]: ['paid', 'partial'] } },
    });
    const monthlyIncome = thisMonthPayments.reduce((s, p) => s + parseFloat(p.amount), 0);

    const thisMonthExpenses = await Expense.findAll({
      where: { ...ownerFilter, date: { [Op.startsWith]: `${currentYear}-${String(currentMonth).padStart(2, '0')}` } },
    });
    const monthlyExpense = thisMonthExpenses.reduce((s, e) => s + parseFloat(e.amount), 0);

    let totalCustomers = 0;
    let totalOwners = 0;
    if (req.user.role === 'admin') {
      totalCustomers = await User.count({ where: { role: 'viewer' } });
      totalOwners = await User.count({ where: { role: 'owner' } });
    } else {
      totalCustomers = await User.count({ where: { role: 'viewer', ...viewerFilter } });
    }

    const allViewers = await User.findAll({
      where: { role: 'viewer', ...viewerFilter },
      attributes: ['id', 'monthlyRent', 'currentBill', 'maintenance'],
      raw: true,
    });

    let pendingPayments = 0;
    for (const viewer of allViewers) {
      const viewerPayments = thisMonthPayments.filter(p => p.userId === viewer.id);
      const totalDue = parseFloat(viewer.monthlyRent || 0) + parseFloat(viewer.currentBill || 0) + parseFloat(viewer.maintenance || 0);
      const collected = viewerPayments
        .filter(p => p.status === 'paid' || p.status === 'partial')
        .reduce((s, p) => s + parseFloat(p.amount), 0);
      if (Math.max(0, totalDue - collected) > 0) pendingPayments++;
    }

    res.json({
      success: true,
      stats: {
        monthlyIncome,
        monthlyExpense,
        monthlyProfit: monthlyIncome - monthlyExpense,
        totalCustomers,
        totalOwners,
        pendingPayments,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
