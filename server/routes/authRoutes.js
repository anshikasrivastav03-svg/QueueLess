
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const User = require('../models/User');

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'none',
  maxAge: 8 * 60 * 60 * 1000,
  path: '/'
};

// CUSTOMER REGISTRATION
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    // AUTOMATIC CUSTOMER LOGIN AFTER REGISTRATION
    const token = jwt.sign(
      {
        id: user._id,
        role: 'user',
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Set customer login cookie
    res.cookie('userToken', token, cookieOptions);

    res.status(201).json({
      message: 'Registration successful!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email is already registered.'
      });
    }

    console.error('Registration error:', error);

    res.status(500).json({
      message: 'Registration failed.'
    });
  }
});

// CUSTOMER LOGIN
router.post('/user/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: 'user',
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.cookie('userToken', token, cookieOptions);

    res.json({
      message: 'Customer login successful!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Customer login error:', error);

    res.status(500).json({
      message: 'Login failed.'
    });
  }
});

// CUSTOMER SESSION
router.get('/user/me', async (req, res) => {
  try {
    const token = req.cookies.userToken;

    if (!token) {
      return res.status(401).json({
        message: 'Please login.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== 'user') {
      return res.status(403).json({
        message: 'Access denied.'
      });
    }

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        message: 'User not found.'
      });
    }

    res.json({ user });

  } catch (error) {
    res.status(401).json({
      message: 'Invalid or expired session.'
    });
  }
});

// CUSTOMER LOGOUT
router.post('/user/logout', (req, res) => {
  res.clearCookie('userToken', cookieOptions);

  res.json({
    message: 'Customer logged out successfully.'
  });
});

// ADMIN LOGIN (EXISTING)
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
      message: 'Login failed.'
    });
  }
});

// ADMIN SESSION (EXISTING)
router.get('/me', adminAuth, (req, res) => {
  res.json({
    authenticated: true,
    email: req.admin.email
  });
});

// ADMIN LOGOUT (EXISTING)
router.post('/logout', (req, res) => {
  res.clearCookie('adminToken', cookieOptions);

  res.json({
    message: 'Logged out successfully.'
  });
});

module.exports = router;
