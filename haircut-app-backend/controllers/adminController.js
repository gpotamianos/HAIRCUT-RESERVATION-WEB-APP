const sendMail = require('../mailer');
const { User, Appointment, Slot } = require('../db'); // Υποθέτω εδώ τα μοντέλα σου είναι εξαγόμενα έτσι
const { Op } = require('sequelize');

// 🔒 Έγκριση ή Απόρριψη Χρήστη με Sequelize
const respondToUser = async (req, res) => {
  const { action, userId } = req.params;
  const secret = req.query.secret;
  const respondSecret = process.env.RESPOND_SECRET || 'simple_secret';
  const barberEmail = process.env.BARBER_EMAIL;

  if (secret !== respondSecret) {
    return res.status(401).send('Unauthorized: Invalid secret');
  }

  try {
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).send('Ο χρήστης δεν βρέθηκε.');

    if (user.status === 'approved') {
      return res.status(400).send('✅ Ο χρήστης έχει ήδη εγκριθεί και δεν μπορεί να αλλάξει.');
    }

    if (user.status === 'rejected') {
      return res.status(400).send('❌ Ο χρήστης έχει ήδη απορριφθεί και δεν μπορεί να αλλάξει.');
    }

    if (action === 'approve') {
      user.status = 'approved';
      await user.save();

      await sendMail({
        from: `"Fade Shave Studio" <${barberEmail}>`,
        to: user.email,
        subject: '✅ Έγκριση Εγγραφής',
        html: `<p>Η εγγραφή σας εγκρίθηκε.</p>`
      });

      return res.send('✅ Ο χρήστης εγκρίθηκε.');

    } else if (action === 'reject') {
      user.status = 'rejected';
      await user.save();

      await sendMail({
        from: `"Fade Shave Studio" <${barberEmail}>`,
        to: user.email,
        subject: '❌ Απόρριψη Εγγραφής',
        html: `<p>Η εγγραφή σας απορρίφθηκε.</p>`
      });

      return res.send('❌ Ο χρήστης απορρίφθηκε.');
    }

    return res.status(400).send('Μη έγκυρη ενέργεια.');

  } catch (err) {
    console.error(err);
    res.status(500).send('Σφάλμα διακομιστή.');
  }
};


// 🗓️ Λήψη ραντεβού για συγκεκριμένη ημέρα

function addOneDay(dateStr) {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

const getAllAppointments = async (req, res) => {
  const { startDate, endDate } = req.query;

  if (!startDate || !endDate) {
    return res.status(400).json({ error: 'Απαιτείται εύρος ημερομηνιών (?startDate & ?endDate).' });
  }

  try {
    const appointments = await Appointment.findAll({
      where: {
        date: {
          [Op.gte]: startDate,
          [Op.lt]: addOneDay(endDate)  // 👇 εξήγηση παρακάτω
        }
      },
      include: [{ model: User, attributes: ['firstname', 'lastname', 'email'] }],
      order: [['date', 'ASC'], ['time', 'ASC']],
    });

    const result = appointments.map(app => ({
      id: app.id,
      date: app.date,
      time: app.time,
      status: app.status,
      userName: `${app.User?.firstname} ${app.User?.lastname}`,
      phone: app.phone
    }));

    res.json(result);
  } catch (err) {
    console.error('❌ Σφάλμα στο getAllAppointments:', err);
    res.status(500).json({ error: 'Σφάλμα κατά την ανάκτηση ραντεβού.' });
  }
};


// 🗓️ Δημιουργία νέων Slots με Sequelize
const createSlots = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({ error: 'Συμπλήρωσε όλα τα πεδία.' });
    }

    const start = toMinutes(startTime);
    const end = toMinutes(endTime);

    if (start >= end) {
      return res.status(400).json({ error: 'Η ώρα έναρξης πρέπει να είναι πριν την ώρα λήξης.' });
    }

    // Φέρνουμε όλα τα slots για την ημερομηνία
    const existingSlots = await Slot.findAll({ where: { date } });

    const existingRanges = existingSlots.map(slot => {
      const [startStr, endStr] = slot.time.split('-').map(s => s.trim());
      return { start: toMinutes(startStr), end: toMinutes(endStr) };
    });

    const newSlots = [];
    for (let t = start; t + 30 <= end; t += 30) {
      newSlots.push({ start: t, end: t + 30 });
    }

    // Έλεγχος για επικαλύψεις
    for (const newSlot of newSlots) {
      const conflict = existingRanges.find(existing => {
        return newSlot.start < existing.end && existing.start < newSlot.end;
      });

      if (conflict) {
        return res.status(400).json({
          error: `Υπάρχει ήδη slot που επικαλύπτεται με το διάστημα ${toTimeString(newSlot.start)}-${toTimeString(newSlot.end)}`
        });
      }
    }

    // Δημιουργούμε τα νέα slots
    const createdSlots = [];
    for (const slot of newSlots) {
      const timeStr = `${toTimeString(slot.start)}-${toTimeString(slot.end)}`;
      const created = await Slot.create({ date, time: timeStr, available: true });
      createdSlots.push(created);
    }

    // Φέρνουμε όλα τα slots μετά την εισαγωγή
    const allSlots = await Slot.findAll({
      where: { date },
      order: [['time', 'ASC']],
      attributes: ['time']
    });

    res.json({
      success: true,
      message: `${createdSlots.length} slots δημιουργήθηκαν.`,
      slots: allSlots.map(s => s.time),
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Σφάλμα κατά την επεξεργασία των slots.' });
  }
};

const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const appointment = await Appointment.findByPk(id, {
      include: User,
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Ενημέρωση status
    appointment.status = status;
    await appointment.save();

    // Στοιχεία χρήστη
    const userEmail = appointment.User.email;
    const barberEmail = process.env.BARBER_EMAIL;

    // Ορισμός subject & περιεχόμενο email
    let subject, html;

    if (status === 'accepted') {
      subject = '✅ Επιβεβαίωση Ραντεβού';
      html = `
        <h2>Το ραντεβού σας επιβεβαιώθηκε!</h2>
        <p>Ημερομηνία: <strong>${appointment.date}</strong></p>
        <p>Ώρα: <strong>${appointment.time}</strong></p>
        <p>Σας περιμένουμε! 💈</p>
      `;
    } else if (status === 'rejected') {
      subject = '❌ Απόρριψη Ραντεβού';
      html = `
        <h2>Δυστυχώς το ραντεβού σας απορρίφθηκε.</h2>
        <p>Ημερομηνία: <strong>${appointment.date}</strong></p>
        <p>Ώρα: <strong>${appointment.time}</strong></p>
        <p>Μπορείτε να δοκιμάσετε ξανά με διαφορετική ώρα ή μέρα.</p>
      `;

      // 👉 Επαναφορά του slot ως διαθέσιμο
      const slot = await Slot.findOne({
        where: {
          date: appointment.date,
          time: appointment.time
        }
      });

      if (slot) {
        await slot.update({ available: true });
      }
    } else {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    // Αποστολή email
    console.log('Προσπαθώ να στείλω email σε:', userEmail);
    await sendMail({
      from: `"Fade Shave Studio" <${barberEmail}>`,
      to: userEmail,
      subject,
      html,
    });

    res.status(200).json({ message: 'Appointment updated and email sent' });
  } catch (err) {
    console.error('❌ Σφάλμα στο updateAppointmentStatus:', err);
    res.status(500).json({ message: 'Server error' });
  }
};



// Βοηθητικές Συναρτήσεις
function toMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function toTimeString(minutes) {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}



module.exports = {
  respondToUser,
  getAllAppointments,
  createSlots,
  updateAppointmentStatus
};
