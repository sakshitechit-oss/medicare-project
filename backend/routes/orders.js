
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

// PLACE MEDICINE ORDER
router.post('/place', verifyToken, (req, res) => {
  const { medicine_id, quantity } = req.body;

  if (req.user.role !== 'patient') {
    return res.status(403).json({
      success: false,
      message: 'Only patients can place orders'
    });
  }

  if (!medicine_id || !Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Valid medicine and quantity are required'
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

      db.beginTransaction(err => {
        if (err) {
          return res.status(500).json({ success: false, message: err.message });
        }

        db.query(
          'SELECT price, stock, expiry_date FROM medicines WHERE id = ? FOR UPDATE',
          [medicine_id],
          (err, medicines) => {
            if (err || medicines.length === 0) {
              return db.rollback(() => res.status(404).json({
                success: false,
                message: 'Medicine not found'
              }));
            }

            const medicine = medicines[0];

            if (new Date(medicine.expiry_date) < new Date(new Date().toISOString().slice(0, 10))) {
              return db.rollback(() => res.status(400).json({
                success: false,
                message: 'Medicine has expired'
              }));
            }

            if (medicine.stock < quantity) {
              return db.rollback(() => res.status(400).json({
                success: false,
                message: 'Insufficient medicine stock'
              }));
            }

            const total = Number(medicine.price) * quantity;

            db.query(
              'INSERT INTO orders (patient_id, total_amount) VALUES (?, ?)',
              [patients[0].id, total],
              (err, orderResult) => {
                if (err) {
                  return db.rollback(() => res.status(500).json({
                    success: false,
                    message: err.message
                  }));
                }

                db.query(
                  'INSERT INTO order_items (order_id, medicine_id, quantity, price) VALUES (?, ?, ?, ?)',
                  [orderResult.insertId, medicine_id, quantity, medicine.price],
                  err => {
                    if (err) {
                      return db.rollback(() => res.status(500).json({
                        success: false,
                        message: err.message
                      }));
                    }

                    db.query(
                      'UPDATE medicines SET stock = stock - ? WHERE id = ?',
                      [quantity, medicine_id],
                      err => {
                        if (err) {
                          return db.rollback(() => res.status(500).json({
                            success: false,
                            message: err.message
                          }));
                        }

                        db.commit(err => {
                          if (err) {
                            return db.rollback(() => res.status(500).json({
                              success: false,
                              message: err.message
                            }));
                          }

                          res.status(201).json({
                            success: true,
                            message: 'Medicine order placed successfully',
                            orderId: orderResult.insertId,
                            totalAmount: total
                          });
                        });
                      }
                    );
                  }
                );
              }
            );
          }
        );
      });
    }
  );
});
// GET MY ORDERS
router.get('/my', verifyToken, (req, res) => {
  if (req.user.role !== 'patient') {
    return res.status(403).json({
      success: false,
      message: 'Only patients can view orders'
    });
  }

  const sql = `
    SELECT
      o.id AS order_id,
      o.total_amount,
      o.status,
      o.created_at,
      m.name AS medicine_name,
      oi.quantity,
      oi.price
    FROM orders o
    JOIN patients p ON o.patient_id = p.id
    JOIN order_items oi ON o.id = oi.order_id
    JOIN medicines m ON oi.medicine_id = m.id
    WHERE p.user_id = ?
    ORDER BY o.created_at DESC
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
      orders: results
    });
  });
});
module.exports = router;
