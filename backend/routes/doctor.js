
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

const verifyDoctor = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Login required'
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);

    if (req.user.role !== 'doctor') {
      return res.status(403).json({
        success: false,
        message: 'Doctor access only'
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

// VIEW DOCTOR APPOINTMENTS
router.get('/appointments', verifyDoctor, (req, res) => {
  const sql = `
    SELECT
      a.id AS appointment_id,
      p.id AS patient_id,
      u.name AS patient_name,
      a.appointment_date,
      a.appointment_time,
      a.status
    FROM appointments a
    JOIN doctors d ON a.doctor_id = d.id
    JOIN patients p ON a.patient_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE d.user_id = ?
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

// CREATE PRESCRIPTION
router.post('/prescriptions', verifyDoctor, (req, res) => {
  const {
    appointment_id,
    patient_id,
    notes,
    medicines
  } = req.body;

  if (!appointment_id || !patient_id ||
      !Array.isArray(medicines) || medicines.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Appointment, patient and medicines are required'
    });
  }

  const validMedicines = medicines.every(m =>
    Number.isInteger(Number(m.medicine_id)) &&
    Number(m.medicine_id) > 0 &&
    Number.isInteger(Number(m.quantity)) &&
    Number(m.quantity) > 0 &&
    typeof m.dosage === 'string' &&
    m.dosage.trim() &&
    typeof m.duration === 'string' &&
    m.duration.trim()
  );

  if (!validMedicines) {
    return res.status(400).json({
      success: false,
      message: 'Please provide valid medicine details'
    });
  }

  const appointmentSql = `
    SELECT a.id, a.patient_id, a.doctor_id
    FROM appointments a
    JOIN doctors d ON a.doctor_id = d.id
    WHERE a.id = ? AND a.patient_id = ? AND d.user_id = ?
  `;

  db.query(
    appointmentSql,
    [appointment_id, patient_id, req.user.id],
    (err, appointments) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      if (appointments.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'Appointment not found or access denied'
        });
      }

      const doctorId = appointments[0].doctor_id;

      db.beginTransaction((err) => {
        if (err) {
          return res.status(500).json({
            success: false,
            message: err.message
          });
        }

        const prescriptionSql = `
          INSERT INTO prescriptions
          (appointment_id, doctor_id, patient_id, notes)
          VALUES (?, ?, ?, ?)
        `;

        db.query(
          prescriptionSql,
          [appointment_id, doctorId, patient_id, notes || ''],
          (err, result) => {
            if (err) {
              return db.rollback(() => {
                res.status(500).json({
                  success: false,
                  message: err.message
                });
              });
            }

            const prescriptionId = result.insertId;

            const values = medicines.map(m => [
              prescriptionId,
              Number(m.medicine_id),
              m.dosage.trim(),
              m.duration.trim(),
              Number(m.quantity)
            ]);

            const itemsSql = `
              INSERT INTO prescription_items
              (prescription_id, medicine_id, dosage, duration, quantity)
              VALUES ?
            `;

            db.query(itemsSql, [values], (err) => {
              if (err) {
                return db.rollback(() => {
                  res.status(500).json({
                    success: false,
                    message: err.message
                  });
                });
              }

              db.commit((err) => {
                if (err) {
                  return db.rollback(() => {
                    res.status(500).json({
                      success: false,
                      message: err.message
                    });
                  });
                }

                res.status(201).json({
                  success: true,
                  message: 'Prescription created successfully',
                  prescription_id: prescriptionId
                });
              });
            });
          }
        );
      });
    }
  );
});

module.exports = router;
