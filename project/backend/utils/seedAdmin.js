const bcrypt = require('bcryptjs');
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ where: { role: 'admin' } });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
      await User.create({
        username: process.env.ADMIN_USERNAME || 'admin',
        email: process.env.ADMIN_EMAIL || 'admin@financemanager.com',
        password: hashedPassword,
        role: 'admin',
        fullName: 'System Administrator',
        isActive: true,
      });
      console.log('✅ Admin user seeded');
    } else {
      console.log('ℹ️  Admin already exists');
    }
  } catch (err) {
    console.error('❌ Seed admin error:', err.message);
  }
};

module.exports = seedAdmin;
