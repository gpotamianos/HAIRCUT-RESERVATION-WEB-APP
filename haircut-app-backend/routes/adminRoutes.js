//  routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/authenticateToken');
const { respondToUser, createSlots, getAllAppointments, updateAppointmentStatus } = require('../controllers/adminController');

// **Αφήνουμε το respond χωρίς authentication**
router.get('/respond/:action/:userId', respondToUser);

// Τα υπόλοιπα routes προστατεύονται
router.use(authenticateToken);

router.post('/create-slots', createSlots);
router.get('/appointments', getAllAppointments);
router.patch('/appointments/:id', updateAppointmentStatus);


module.exports = router;
