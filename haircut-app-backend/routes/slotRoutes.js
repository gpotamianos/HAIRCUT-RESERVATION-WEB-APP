const express = require('express');
const router = express.Router();
const {
  getAvailableSlots,
  generateSlots,
  closeSlot,
  bookSlot,
  deleteSlots
} = require('../controllers/slotController');

// ✅ Λήψη διαθέσιμων slots για συγκεκριμένη ημερομηνία
router.get('/', getAvailableSlots);

// ✅ Δημιουργία slots για συγκεκριμένη ημερομηνία
router.post('/generate', generateSlots);

// ✅ Κλείσιμο συγκεκριμένου slot (διαθέσιμο → μη διαθέσιμο)
router.patch('/:id/close', closeSlot);

// ✅ Κράτηση slot για χρήστη
router.post('/book', bookSlot);

// ✅ Διαγραφή πολλών slots με βάση τα ids
router.post('/delete', deleteSlots);

module.exports = router;
