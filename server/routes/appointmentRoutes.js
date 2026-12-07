
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const Appointment = require('../models/Appointment');
const adminAuth = require('../middleware/adminAuth');
const userAuth = require('../middleware/userAuth');

// Public: Create appointment
// If a customer is logged in, link the booking to their account.
router.post('/', async (req, res) => {
  try {
    const { name, email, date } = req.body;

    if (!name || !email || !date) {
      return res.status(400).json({
        message: 'Name, email and date are required.'
      });
    }

    let userId = null;
    const token = req.cookies.userToken;

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role === 'user') {
          userId = decoded.id;
        }
      } catch (error) {
        return res.status(401).json({
          message: 'Your login session has expired. Please login again.'
        });
      }
    }

    const bookingId =
      'QL-' + crypto.randomBytes(6).toString('hex').toUpperCase();

    const appointment = new Appointment({
      bookingId,
      userId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      date
    });

    await appointment.save();

    res.status(201).json({
      message: 'Appointment booked successfully!',
      appointment
    });

  } catch (error) {
    res.status(500).json({
      message: 'Booking failed',
      error: error.message
    });
  }
});

// Public: Customer tracks appointment using Booking ID and email
router.get('/track', async (req, res) => {
  try {
    const bookingId = req.query.bookingId?.trim().toUpperCase();
    const email = req.query.email?.trim().toLowerCase();

    if (!bookingId || !email) {
      return res.status(400).json({
        message: 'Booking ID and email are required.'
      });
    }

    const appointment = await Appointment.findOne({
      bookingId,
      email
    }).select('bookingId name email date status createdAt');

    if (!appointment) {
      return res.status(404).json({
        message: 'No appointment found. Please check your details.'
      });
    }

    res.json({
      message: 'Appointment found!',
      appointment
    });

  } catch (error) {
    res.status(500).json({
      message: 'Unable to track appointment.'
    });
  }
});

// Customer only: Get their own appointments
router.get('/my', userAuth, async (req, res) => {
  try {
    const appointments = await Appointment.find({
      userId: req.user.id
    }).sort({
      createdAt: -1
    });

    res.status(200).json(appointments);

  } catch (error) {
    res.status(500).json({
      message: 'Could not fetch your appointments.'
    });
  }
});

// Admin only: Get all appointments
router.get('/', adminAuth, async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({
      createdAt: -1
    });

    res.status(200).json(appointments);

  } catch (error) {
    res.status(500).json({
      message: 'Could not fetch appointments',
      error: error.message
    });
  }
});

// Admin only: Update appointment
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { name, email, date, status } = req.body;

    const updatedData = {
      name,
      email,
      date
    };

    if (status !== undefined) {
      updatedData.status = status;
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      updatedData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found'
      });
    }

    res.json({
      message: 'Appointment updated successfully!',
      appointment
    });

  } catch (error) {
    res.status(500).json({
      message: 'Update failed',
      error: error.message
    });
  }
});

// Admin only: Delete appointment
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(
      req.params.id
    );

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found'
      });
    }

    res.json({
      message: 'Appointment deleted successfully!'
    });

  } catch (error) {
    res.status(500).json({
      message: 'Delete failed',
      error: error.message
    });
  }
});

module.exports = router;
