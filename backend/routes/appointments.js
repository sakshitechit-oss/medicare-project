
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

// BOOK APPOINTMENT
router.post('/book', verifyToken, (req, res) => {
  const { doctor_id, appointment_date, appointment_time } = req.body;

  if (req.user.role !== 'patient') {
    return res.status(403).json({
      success: false,
      message: 'Only patients can book appointments'
    });
  }

  if (!doctor_id || !appointment_date || !appointment_time) {
    return res.status(400).json({
      success: false,
      message: 'Doctor, date and time are required'
    });
  }

  db.query(
    'SELECT id FROM patients WHERE user_id = ?',
    [req.user.id],
    (err, patients) => {
      if (err) {
        return res.status(500).json({ success: false, message: err.message });
      }

      if (patients.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Patient profile not found'
        });
      }

      const patientId = patients[0].id;

      db.query(
        `INSERT INTO appointments
        (patient_id, doctor_id, appointment_date, appointment_time)
        VALUES (?, ?, ?, ?)`,
        [patientId, doctor_id, appointment_date, appointment_time],
        (err, result) => {
          if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
              return res.status(409).json({
                success: false,
                message: 'This doctor slot is already booked'
              });
            }

            return res.status(500).json({
              success: false,
              message: err.message
            });
          }

          res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            appointmentId: result.insertId
          });
        }
      );
    }
  );
});

// GET MY APPOINTMENTS
router.get('/my', verifyToken, (req, res) => {
  if (req.user.role !== 'patient') {
    return res.status(403).json({
      success: false,
      message: 'Only patients can view patient appointments'
    });
  }

  const sql = `
    SELECT a.id, u.name AS doctor_name,
           d.specialization, a.appointment_date,
           a.appointment_time, a.status
    FROM appointments a
    JOIN doctors d ON a.doctor_id = d.id
    JOIN users u ON d.user_id = u.id
    JOIN patients p ON a.patient_id = p.id
    WHERE p.user_id = ?
    ORDER BY a.appointment_date DESC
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
      appointments: results
    });
  });
});

module.exports = router;
