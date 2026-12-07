
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

// Verify Login Token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Login required'
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

// BOOK LAB TEST
router.post('/book', verifyToken, (req, res) => {
  const { lab_test_id, booking_date } = req.body;

  if (req.user.role !== 'patient') {
    return res.status(403).json({
      success: false,
      message: 'Only patients can book lab tests'
    });
  }

  if (!lab_test_id || !booking_date) {
    return res.status(400).json({
      success: false,
      message: 'Lab test and booking date are required'
    });
  }

  db.query(
    'SELECT id FROM patients WHERE user_id = ?',
    [req.user.id],
    (err, patients) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      if (patients.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Patient profile not found'
        });
      }

      db.query(
        'INSERT INTO lab_bookings (patient_id, lab_test_id, booking_date) VALUES (?, ?, ?)',
        [patients[0].id, lab_test_id, booking_date],
        (err, result) => {
          if (err) {
            return res.status(500).json({
              success: false,
              message: err.message
            });
          }

          res.status(201).json({
            success: true,
            message: 'Lab test booked successfully',
            bookingId: result.insertId
          });
        }
      );
    }
  );
});

// GET MY LAB BOOKINGS
router.get('/my', verifyToken, (req, res) => {
  if (req.user.role !== 'patient') {
    return res.status(403).json({
      success: false,
      message: 'Only patients can view lab bookings'
    });
  }

  const sql = `
    SELECT lb.id, lt.test_name, lt.price,
           lb.booking_date, lb.status
    FROM lab_bookings lb
    JOIN lab_tests lt ON lb.lab_test_id = lt.id
    JOIN patients p ON lb.patient_id = p.id
    WHERE p.user_id = ?
    ORDER BY lb.booking_date DESC
  `;

  db.query(sql, [req.user.id], (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }

    res.json({
      success: true,
      bookings: results
    });
  });
});

module.exports = router;
