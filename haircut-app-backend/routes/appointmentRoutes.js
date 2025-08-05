//     appointemnetRoutes.js
const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getUserAppointments,
  acceptAppointment,
  rejectAppointment,
  getAppointmentsByDate
} = require('../controllers/appointmentController');

// Κράτηση ραντεβού
router.post('/book-appointment', bookAppointment);

// Εμφάνιση ραντεβού χρήστη
router.get('/appointments/:userId', getUserAppointments);

// Αποδοχή ραντεβού (μέσω κουρέα)
router.get('/accept', acceptAppointment);

// Απόρριψη ραντεβού (μέσω κουρέα)
router.get('/reject', rejectAppointment);

// Λήψη ραντεβού με βάση την ημερομηνία (π.χ. για admin panel)
router.get('/appointments-by-date', getAppointmentsByDate);

module.exports = router;
