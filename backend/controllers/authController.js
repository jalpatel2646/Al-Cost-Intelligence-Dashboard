/**
 * Auth Controller
 * Handles user registration and login.
 * Falls back to in-memory store if MongoDB is unavailable.
 */

const User          = require('../models/User');
const { generateToken } = require('../utils/generateToken');

// In-memory fallback store (used when MongoDB is not connected)
const memUsers = [];

// ── Register ──────────────────────────────────────────────────────────────
const register = async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ error: 'name, email, and password are required' });

  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters' });

  try {
    // Try MongoDB first
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const user  = await User.create({ name, email, password });
    const token = generateToken({ id: user._id, email: user.email, name: user.name, role: user.role });

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    // MongoDB unavailable — use in-memory fallback
    if (err.name === 'MongooseError' || err.name === 'MongoNotConnectedError' || err.message?.includes('connect')) {
      const exists = memUsers.find(u => u.email === email);
      if (exists) return res.status(409).json({ error: 'Email already registered' });

      const bcrypt = require('bcryptjs');
      const hash   = await bcrypt.hash(password, 10);
      const user   = { id: Date.now().toString(), name, email, password: hash, role: 'analyst' };
      memUsers.push(user);

      const token = generateToken({ id: user.id, email, name, role: user.role });
      return res.status(201).json({
        token,
        user: { id: user.id, name, email, role: user.role },
      });
    }
    next(err);
  }
};

// ── Login ─────────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'email and password are required' });

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken({ id: user._id, email: user.email, name: user.name, role: user.role });
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    // MongoDB unavailable — use in-memory fallback
    if (err.name === 'MongooseError' || err.name === 'MongoNotConnectedError' || err.message?.includes('connect')) {
      const bcrypt   = require('bcryptjs');
      const memUser  = memUsers.find(u => u.email === email);
      if (!memUser) return res.status(401).json({ error: 'Invalid email or password' });

      const match = await bcrypt.compare(password, memUser.password);
      if (!match) return res.status(401).json({ error: 'Invalid email or password' });

      const token = generateToken({ id: memUser.id, email, name: memUser.name, role: memUser.role });
      return res.json({
        token,
        user: { id: memUser.id, name: memUser.name, email, role: memUser.role },
      });
    }
    next(err);
  }
};

// ── Get current user ──────────────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    // Fallback: return token payload
    res.json({ id: req.user.id, email: req.user.email, name: req.user.name, role: req.user.role });
  }
};

module.exports = { register, login, getMe };
