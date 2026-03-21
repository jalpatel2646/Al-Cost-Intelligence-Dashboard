/**
 * Global Error Handler
 * Catches errors thrown in route handlers and returns consistent JSON errors.
 */

const errorHandler = (err, _req, res, _next) => {
  console.error('[ERROR]', err.message);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ error: messages.join(', ') });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ error: `${field} already exists` });
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
};

module.exports = { errorHandler };
