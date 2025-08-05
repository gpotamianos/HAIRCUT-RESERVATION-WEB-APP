//   index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');

const { initDb } = require('./db');
const deleteOldSlots = require('./utils/deleteSlots');
const { generateSlotsForWeek } = require('./utils/autoSlotGenerator');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/appointments', require('./routes/appointmentRoutes'));
app.use('/users', require('./routes/usersRoutes'));
app.use('/slots', require('./routes/slotRoutes'));
app.use('/admin', require('./routes/adminRoutes'));

(async () => {
  try {
    // ✅ Σύνδεση με βάση δεδομένων
    await initDb();

    // ✅ Δημιουργία αρχικών slots
    await generateSlotsForWeek();

    // ✅ Διαγραφή παλιών slots στην εκκίνηση
    await deleteOldSlots();

    // 🕑 Καθημερινή δημιουργία slots (00:05)
    cron.schedule('5 0 * * *', async () => {
      console.log('🕑 Δημιουργία νέων slots ξεκίνησε...');
      await generateSlotsForWeek();
    });

    // 🕑 Καθημερινός καθαρισμός slots (00:30)
    cron.schedule('30 0 * * *', async () => {
      console.log('🕑 Αυτόματος καθαρισμός παλιών slots ξεκίνησε...');
      await deleteOldSlots();
    });

    // ✅ Εκκίνηση του server
    app.listen(PORT, () => {
      console.log(`🟢 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Σφάλμα κατά την εκκίνηση του server:', err);
  }
})();

