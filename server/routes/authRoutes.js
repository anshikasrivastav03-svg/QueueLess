const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();
const adminAuth = require('../middleware/adminAuth');

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 8 * 60 * 60 * 1000,
  path: '/'
};

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.'
      });
    }

    const validEmail =
      email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase();

    const validPassword = await bcrypt.compare(
      password,
      process.env.ADMIN_PASSWORD_HASH
    );

    if (!validEmail || !validPassword) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      {
        role: 'admin',
        email: process.env.ADMIN_EMAIL
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.cookie('adminToken', token, cookieOptions);

    res.json({
      message: 'Admin login successful!',
      authenticated: true
    });

  } catch (error) {
    res.status(500).json({
      message: 'Login failed.',
      error: error.message
    });
  }
});

// Check Admin Session
router.get('/me', adminAuth, (req, res) => {
  res.json({
    authenticated: true,
    email: req.admin.email
  });
});

// Admin Logout
router.post('/logout', (req, res) => {
  res.clearCookie('adminToken', cookieOptions);

  res.json({
    message: 'Logged out successfully.'
  });
});

module.exports = router;