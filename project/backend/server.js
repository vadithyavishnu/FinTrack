require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { connectDB } = require('./config/db');
const seedAdmin = require('./utils/seedAdmin');
const errorMiddleware = require('./middleware/errorMiddleware');

if (process.env.NODE_ENV === 'production' && !process.env.FRONTEND_URL) {
  console.error('FATAL: FRONTEND_URL environment variable is required in production');
  process.exit(1);
}

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const exportRoutes = require('./routes/exportRoutes');

const User = require('./models/User');
const Payment = require('./models/Payment');
const Expense = require('./models/Expense');
const Notification = require('./models/Notification');
const NotificationPreference = require('./models/NotificationPreference');

User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });
Payment.belongsTo(User, { foreignKey: 'userId', as: 'payer' });

User.hasMany(Expense, { foreignKey: 'ownerId', as: 'expenses' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId' });

User.hasOne(NotificationPreference, { foreignKey: 'userId', as: 'notificationPrefs' });
NotificationPreference.belongsTo(User, { foreignKey: 'userId' });

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/export', exportRoutes);

app.get('/api/health', (req, res) => res.json({ success: true, message: 'Finance Manager API running' }));

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await seedAdmin();

  const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`FATAL: Port ${PORT} is already in use. Stop the existing process or set PORT to a different value in backend/.env.`);
    } else {
      console.error('Server error:', error);
    }
    process.exit(1);
  });
};

start();
