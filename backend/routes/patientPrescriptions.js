
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

const verifyPatient = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Login required'
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);

    if (req.user.role !== 'patient') {
      return res.status(403).json({
        success: false,
        message: 'Patient access only'
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

router.get('/my', verifyPatient, (req, res) => {
  const sql = `
    SELECT
      p.id AS prescription_id,
      p.notes,
      p.created_at,
      u.name AS doctor_name,
      m.name AS medicine_name,
      pi.dosage,
      pi.duration,
      pi.quantity
    FROM prescriptions p
    JOIN patients pt ON p.patient_id = pt.id
    JOIN doctors d ON p.doctor_id = d.id
    JOIN users u ON d.user_id = u.id
    JOIN prescription_items pi ON p.id = pi.prescription_id
    JOIN medicines m ON pi.medicine_id = m.id
    WHERE pt.user_id = ?
    ORDER BY p.created_at DESC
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
      prescriptions: results
    });
  });
});

module.exports = router;
