const labBookingRoutes = require('./routes/labBookings');
const orderRoutes = require('./routes/orders');
const doctorRoutes = require('./routes/doctor');
const patientPrescriptionRoutes = require('./routes/patientPrescriptions');
const pharmacistRoutes = require('./routes/pharmacist');
const adminRoutes = require('./routes/admin');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db');
const authRoutes = require('./routes/auth');
const appointmentRoutes = require('./routes/appointments');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication Routes
app.use('/api/auth', authRoutes);

// Appointment Routes
app.use('/api/appointments', appointmentRoutes);
app.use('/api/lab-bookings', labBookingRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api/pharmacist', pharmacistRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/patient-prescriptions', patientPrescriptionRoutes);
// Home Route
app.get('/', (req, res) => {
  res.send('Welcome to MediCare Backend API!');
});

// Database Connection Test
app.get('/api/test-db', (req, res) => {
  db.query('SELECT 1 AS result', (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Database connection failed',
        error: err.message
      });
    }

    res.status(200).json({
      success: true,
      message: 'MediCare Database Working Successfully!',
      data: results
    });
  });
});
// Get All Lab Tests API
app.get('/api/lab-tests', (req, res) => {
  db.query('SELECT * FROM lab_tests', (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: err.message
      });
    }

    res.json({
      success: true,
      labTests: results
    });
  });
});
// Get All Medicines API
app.get('/api/medicines', (req, res) => {
  db.query('SELECT * FROM medicines', (err, results) => {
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
  });
});

// Get All Doctors API
app.get('/api/doctors', (req, res) => {
  const sql = `
    SELECT
      doctors.id,
      users.name,
      doctors.specialization,
      doctors.qualification,
      doctors.experience,
      doctors.consultation_fee
    FROM doctors
    JOIN users ON doctors.user_id = users.id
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
      doctors: results
    });
  });
});

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
app.listen(PORT, () => {
  console.log(`MediCare server running on port ${PORT}`);
});
