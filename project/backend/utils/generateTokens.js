const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwtConfig');

const generateAccessToken = (payload) => {
  return jwt.sign(payload, jwtConfig.accessSecret, { expiresIn: jwtConfig.accessExpire });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, jwtConfig.accessSecret);
};

module.exports = { generateAccessToken, verifyAccessToken };
