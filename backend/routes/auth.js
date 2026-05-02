const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { full_name, email, password, phone, address } = req.body;

  if (!full_name || !email || !password)
    return res.status(400).json({ error: 'Name, email and password are required' });

  try {
    const existing = await db.query(
      `SELECT user_id FROM USERS WHERE email = :email`,
      [email]
    );
    if (existing.rows.length > 0)
      return res.status(409).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);

    await db.query(
      `INSERT INTO USERS (full_name, email, password, phone, address)
       VALUES (:full_name, :email, :password, :phone, :address)`,
      [full_name, email, hashed, phone || null, address || null],
      { autoCommit: true }
    );

    res.status(201).json({ message: 'Account created successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  try {
    const result = await db.query(
      `SELECT user_id, full_name, email, password, role FROM USERS WHERE email = :email`,
      [email]
    );

    if (result.rows.length === 0)
      return res.status(401).json({ error: 'Invalid email or password' });

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.PASSWORD);

    if (!match)
      return res.status(401).json({ error: 'Invalid email or password' });

    const token = jwt.sign(
      { user_id: user.USER_ID, email: user.EMAIL, role: user.ROLE },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        user_id: user.USER_ID,
        full_name: user.FULL_NAME,
        email: user.EMAIL,
        role: user.ROLE
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

module.exports = router;