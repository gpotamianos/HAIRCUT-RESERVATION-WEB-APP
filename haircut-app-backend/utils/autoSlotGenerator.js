const { Slot } = require('../db');
const { format, addDays } = require('date-fns');

// 🧠 Ορισμός εβδομαδιαίου προγράμματος
const schedule = {
  0: ['12:00', '22:00'], // Κυριακή
  1: null,               // Δευτέρα (κενή)
  2: ['20:30', '00:00'], // Τρίτη
  3: ['16:30', '23:00'], // Τετάρτη
  4: ['20:30', '00:00'], // Πέμπτη
  5: null,               // Παρασκευή (κενή)
  6: ['16:00', '20:30'], // Σάββατο
};

// 👉 Μορφοποίηση ώρας σε HH:MM
function formatTime(date) {
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

// 👉 Δημιουργεί slots ανά 30 λεπτά
function generateSlotsForDate(dateStr, start, end, duration = 30) {
  const slots = [];
  let [startH, startM] = start.split(':').map(Number);
  let [endH, endM] = end.split(':').map(Number);

  let startTime = new Date(dateStr);
  startTime.setHours(startH, startM, 0, 0);

  let endTime = new Date(dateStr);
  if (end === '00:00') {
    endTime.setDate(endTime.getDate() + 1); // επόμενη μέρα
  }
  endTime.setHours(endH, endM, 0, 0);

  while (startTime < endTime) {
    const slotStart = new Date(startTime);
    startTime.setMinutes(startTime.getMinutes() + duration);
    const slotEnd = new Date(startTime);

    slots.push({
      date: format(slotStart, 'yyyy-MM-dd'),
      time: `${formatTime(slotStart)}-${formatTime(slotEnd)}`,
      available: 1,
    });
  }

  return slots;
}

// 🔁 Γεννά slots για τις επόμενες X μέρες
async function generateSlotsForWeek(days = 14) {
  const today = new Date();

  for (let i = 0; i < days; i++) {
    const dateObj = addDays(today, i);
    const day = dateObj.getDay();
    const dateStr = format(dateObj, 'yyyy-MM-dd');

    if (!schedule[day]) continue;

    const [start, end] = schedule[day];
    const slots = generateSlotsForDate(dateStr, start, end, 30);

    for (const slot of slots) {
      const exists = await Slot.findOne({
        where: { date: slot.date, time: slot.time }
      });

      if (!exists) {
        await Slot.create(slot);
      }
    }
  }

  console.log('✅ Αυτόματη δημιουργία slots ολοκληρώθηκε');
}

// 🔁 Γεννά slots για συγκεκριμένη μέρα (offset ημέρες από σήμερα)
async function generateSlotsForDay(offset = 14) {
  const targetDate = addDays(new Date(), offset);
  const day = targetDate.getDay();
  const dateStr = format(targetDate, 'yyyy-MM-dd');

  if (!schedule[day]) return;

  const [start, end] = schedule[day];
  const slots = generateSlotsForDate(dateStr, start, end, 30);

  for (const slot of slots) {
    const exists = await Slot.findOne({
      where: { date: slot.date, time: slot.time }
    });

    if (!exists) {
      await Slot.create(slot);
    }
  }

  console.log(`✅ Δημιουργήθηκαν slots για τη μέρα: ${dateStr}`);
}

module.exports = {
  generateSlotsForWeek,
  generateSlotsForDay
};

// ✅ Αυτόματη εκτέλεση μόνο αν το αρχείο τρέχει απευθείας (όχι αν γίνεται import)
if (require.main === module) {
  generateSlotsForWeek().then(() => {
    console.log('🟢 Ολοκληρώθηκε');
  }).catch(err => {
    console.error('❌ Σφάλμα:', err);
  });
}
