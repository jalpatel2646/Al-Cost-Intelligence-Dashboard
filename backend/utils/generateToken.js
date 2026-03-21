/**
 * Token Utility
 * Generates a signed JWT token valid for 7 days.
 */

const jwt = require('jsonwebtoken');

function generateToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

module.exports = { generateToken };
