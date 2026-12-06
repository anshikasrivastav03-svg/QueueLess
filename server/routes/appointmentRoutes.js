const express = require('express');
const router = express.Router();
const crypto = require('crypto');

const Appointment = require('../models/Appointment');
const adminAuth = require('../middleware/adminAuth');

// Public: Create appointment
router.post('/', async (req, res) => {
  try {
    const { name, email, date } = req.body;

    if (!name || !email || !date) {
      return res.status(400).json({
        message: 'Name, email and date are required.'
      });
    }

    // Generate a unique booking reference
    const bookingId =
      'QL-' + crypto.randomBytes(6).toString('hex').toUpperCase();

    const appointment = new Appointment({
      bookingId,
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

// Public: Customer tracks their appointment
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