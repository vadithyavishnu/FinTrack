module.exports = {
  accessSecret: process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'fallback_access_secret',
  refreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + '_refresh' || 'fallback_refresh_secret',
  accessExpire: process.env.JWT_ACCESS_EXPIRE || '15m',
  refreshExpire: process.env.JWT_REFRESH_EXPIRE || '7d',
};
