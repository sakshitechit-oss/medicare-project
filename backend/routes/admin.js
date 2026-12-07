
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

const verifyAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Login required'
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access only'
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

// ADMIN DASHBOARD SUMMARY
router.get('/dashboard', verifyAdmin, (req, res) => {
  const queries = [
    'SELECT COUNT(*) AS total FROM users WHERE role = "patient"',
    'SELECT COUNT(*) AS total FROM doctors',
    'SELECT COUNT(*) AS total FROM appointments',
    'SELECT COUNT(*) AS total FROM medicines',
    'SELECT COUNT(*) AS total FROM orders'
  ];

  Promise.all(
    queries.map(query =>
      new Promise((resolve, reject) => {
        db.query(query, (err, result) => {
          if (err) reject(err);
          else resolve(result[0].total);
        });
      })
    )
  )
    .then(results => {
      res.json({
        success: true,
        dashboard: {
          patients: results[0],
          doctors: results[1],
          appointments: results[2],
          medicines: results[3],
          orders: results[4]
        }
      });
    })
    .catch(error => {
      res.status(500).json({
        success: false,
        message: error.message
      });
    });
});

// VIEW ALL USERS
router.get('/users', verifyAdmin, (req, res) => {
  db.query(
    'SELECT id, name, email, role, created_at FROM users ORDER BY id DESC',
    (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      res.json({ success: true, users: results });
    }
  );
});

// VIEW ALL ORDERS
router.get('/orders', verifyAdmin, (req, res) => {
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

    res.json({ success: true, orders: results });
  });
});

module.exports = router;
