
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

const verifyPharmacist = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Login required'
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);

    if (req.user.role !== 'pharmacist') {
      return res.status(403).json({
        success: false,
        message: 'Pharmacist access only'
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

// VIEW ALL MEDICINES
router.get('/medicines', verifyPharmacist, (req, res) => {
  db.query(
    'SELECT * FROM medicines ORDER BY id DESC',
    (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      res.json({
        success: true,
        medicines: results
      });
    }
  );
});

// UPDATE MEDICINE STOCK
router.put('/medicines/:id/stock', verifyPharmacist, (req, res) => {
  const medicineId = Number(req.params.id);
  const stock = Number(req.body.stock);

  if (!Number.isInteger(medicineId) || medicineId <= 0 ||
      !Number.isInteger(stock) || stock < 0) {
    return res.status(400).json({
      success: false,
      message: 'Valid medicine ID and stock are required'
    });
  }

  db.query(
    'UPDATE medicines SET stock = ? WHERE id = ?',
    [stock, medicineId],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Medicine not found'
        });
      }

      res.json({
        success: true,
        message: 'Medicine stock updated successfully'
      });
    }
  );
});

// VIEW ALL ORDERS
router.get('/orders', verifyPharmacist, (req, res) => {
  const sql = `
    SELECT o.id, u.name AS patient_name,
           o.total_amount, o.status, o.created_at
    FROM orders o
    JOIN patients p ON o.patient_id = p.id
    JOIN users u ON p.user_id = u.id
    ORDER BY o.id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }

    res.json({
      success: true,
      orders: results
    });
  });
});

module.exports = router;
