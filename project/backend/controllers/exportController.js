const { Op } = require('sequelize');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const User = require('../models/User');

const toCSV = (headers, rows) => {
  const lines = [headers.join(',')];
  for (const row of rows) {
    const vals = headers.map(h => {
      const v = row[h] !== undefined && row[h] !== null ? String(row[h]) : '';
      return v.includes(',') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;
    });
    lines.push(vals.join(','));
  }
  return lines.join('\n');
};

exports.exportTransactions = async (req, res) => {
  try {
    const ownerId = req.user.role === 'owner' ? req.user.id : null;
    const paymentWhere = ownerId ? { ownerId } : {};
    const expenseWhere = ownerId ? { ownerId } : {};

    const payments = await Payment.findAll({
      where: paymentWhere,
      include: [{ model: User, as: 'payer', attributes: ['username', 'fullName'] }],
      raw: true,
      nest: true,
    });

    const expenses = await Expense.findAll({ where: expenseWhere, raw: true });

    const transactions = [
      ...payments.map(p => ({
        Type: 'Income',
        Amount: p.amount,
        Category: p.type,
        Description: `${p.type} from ${p.payer?.fullName || p.payer?.username || '?'}`,
        Date: p.paidOn ? new Date(p.paidOn).toISOString().split('T')[0] : '',
        Status: p.status,
      })),
      ...expenses.map(e => ({
        Type: 'Expense',
        Amount: e.amount,
        Category: e.category,
        Description: e.title,
        Date: e.date,
        Status: 'paid',
      })),
    ];

    transactions.sort((a, b) => (a.Date > b.Date ? -1 : 1));

    const csv = toCSV(['Type', 'Amount', 'Category', 'Description', 'Date', 'Status'], transactions);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.exportPayments = async (req, res) => {
  try {
    const where = req.user.role === 'owner' ? { ownerId: req.user.id } : {};

    const payments = await Payment.findAll({
      where,
      include: [{ model: User, as: 'payer', attributes: ['username', 'fullName'] }],
      raw: true,
      nest: true,
    });

    const rows = payments.map(p => ({
      'Payer': p.payer?.fullName || p.payer?.username || '?',
      'Amount': p.amount,
      'Type': p.type,
      'Status': p.status,
      'Month': `${p.month}/${p.year}`,
      'Paid On': p.paidOn ? new Date(p.paidOn).toISOString().split('T')[0] : '',
      'Reference': p.reference || '',
    }));

    const csv = toCSV(['Payer', 'Amount', 'Type', 'Status', 'Month', 'Paid On', 'Reference'], rows);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=payments.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.exportExpenses = async (req, res) => {
  try {
    const where = req.user.role === 'owner' ? { ownerId: req.user.id } : {};
    const expenses = await Expense.findAll({ where, raw: true });

    const rows = expenses.map(e => ({
      'Title': e.title,
      'Amount': e.amount,
      'Category': e.category,
      'Date': e.date,
      'Description': e.description || '',
    }));

    const csv = toCSV(['Title', 'Amount', 'Category', 'Date', 'Description'], rows);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
