// controllers/slotController.js
const { Slot } = require('../db');
const { format } = require('date-fns');
const { timesOverlap } = require('../utils/timeUtils');
 
// 🧠 Δημιουργία slots ανά 50 λεπτά
function generateSlotsForDate(date, startTime = "09:00", endTime = "21:00", duration = 50) {
  const slots = [];
  const [startHour, startMin] = startTime.split(":").map(Number);
  const [endHour, endMin] = endTime.split(":").map(Number);

  const start = new Date(date);
  start.setHours(startHour, startMin, 0, 0);
  const end = new Date(date);
  end.setHours(endHour, endMin, 0, 0);

  while (start < end) {
    const slotStart = new Date(start);
    start.setMinutes(start.getMinutes() + duration);
    const slotEnd = new Date(start);

    const timeString = `${formatTime(slotStart)}-${formatTime(slotEnd)}`;
    slots.push({
      date: format(slotStart, 'yyyy-MM-dd'),
      time: timeString,
      available: true,
    });
  }

  return slots;
}

function formatTime(date) {
  const h = date.getHours().toString().padStart(2, "0");
  const m = date.getMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

// 🎯 GET /api/slots?date=YYYY-MM-DD
exports.getAvailableSlots = async (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: 'Παρακαλώ δώστε ημερομηνία.' });

  try {
    const slots = await Slot.findAll({
      where: { date, available: true},
      order: [['time', 'ASC']]
    });
    res.json({ slots });
  } catch (err) {
    console.error('❌ Σφάλμα στην ανάκτηση διαθέσιμων slots:', err);
    res.status(500).json({ error: 'Σφάλμα εξυπηρέτησης.' });
  }
};

// 🎯 POST /api/slots/generate
exports.generateSlots = async (req, res) => {
  const { date } = req.body;
  if (!date) return res.status(400).json({ error: 'Παρακαλώ δώστε ημερομηνία.' });

  try {
    const existingSlots = await Slot.findAll({ where: { date } });

    const existingTimes = existingSlots.map(slot => {
      const [start, end] = slot.time.split('-');
      return { start, end };
    });

    const newSlots = generateSlotsForDate(date);

    for (const slot of newSlots) {
      const [newStart, newEnd] = slot.time.split('-');
      const conflict = existingTimes.find(existing =>
        timesOverlap(newStart, newEnd, existing.start, existing.end)
      );

      if (conflict) {
        return res.status(400).json({
          error: `Σύγκρουση με υπάρχον slot: ${conflict.start}-${conflict.end}`
        });
      }
    }

    await Slot.bulkCreate(newSlots);
    res.json({ success: true, inserted: newSlots.length });

  } catch (err) {
    console.error('❌ Σφάλμα δημιουργίας slots:', err);
    res.status(500).json({ error: 'Σφάλμα αποθήκευσης.' });
  }
};

// 🎯 PATCH /api/slots/:id/close
exports.closeSlot = async (req, res) => {
  const { id } = req.params;
  try {
    const slot = await Slot.findByPk(id);
    if (!slot) return res.status(404).json({ error: 'Slot δεν βρέθηκε.' });

    slot.available = false;
    await slot.save();
    res.json({ success: true, message: `Το slot με id ${id} έκλεισε.` });
  } catch (err) {
    console.error('❌ Σφάλμα κλεισίματος slot:', err);
    res.status(500).json({ error: 'Σφάλμα ενημέρωσης.' });
  }
};

// 🎯 POST /api/slots/book
exports.bookSlot = async (req, res) => {
  const { date, time, userId } = req.body;
  if (!date || !time || !userId) {
    return res.status(400).json({ error: 'Παρακαλώ δώστε ημερομηνία, ώρα και userId.' });
  }

  try {
    const slot = await Slot.findOne({ where: { date, time } });
    if (!slot) return res.status(404).json({ error: 'Το slot δεν βρέθηκε.' });
    if (!slot.available) return res.status(400).json({ error: 'Το slot δεν είναι διαθέσιμο.' });

    slot.available = false;
    await slot.save();

    res.json({ success: true, message: 'Ραντεβού κλεισμένο!' });
  } catch (err) {
    console.error('❌ Σφάλμα κράτησης slot:', err);
    res.status(500).json({ error: 'Σφάλμα κράτησης.' });
  }
};

exports.deleteSlots = async (req, res) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: 'Δεν δόθηκαν IDs για διαγραφή.' });
  }

  try {
    const deletedCount = await Slot.destroy({
      where: {
        id: ids
      }
    });

    return res.json({
      success: true,
      deleted: deletedCount
    });

  } catch (err) {
    console.error('❌ Σφάλμα διαγραφής slots:', err);
    return res.status(500).json({ error: 'Σφάλμα διαγραφής.' });
  }
};
