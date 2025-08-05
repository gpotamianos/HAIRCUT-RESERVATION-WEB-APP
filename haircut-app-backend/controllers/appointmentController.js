// controllers/appointmentController.js
const { User, Appointment, Slot, sequelize } = require('../db');
const sendMail = require('../mailer');
const { Op } = require('sequelize');

// 📅 Κράτηση ραντεβού
const bookAppointment = async (req, res) => {
  const { name, phone, date, time, user_id } = req.body;
  const barberEmail = process.env.BARBER_EMAIL;

  if (!name || !phone || !date || !time || !user_id) {
    return res.status(400).json({ error: 'Λείπουν απαραίτητα πεδία.' });
  }

  try {
    const user = await User.findByPk(user_id);
    if (!user) return res.status(400).json({ error: 'Μη έγκυρος χρήστης.' });
    if (!user.status==="reject") return res.status(403).json({ error: 'Ο χρήστης δεν είναι εγκεκριμένος.' });

    const slot = await Slot.findOne({ where: { date, time } });
    if (!slot) return res.status(400).json({ error: 'Μη έγκυρο slot.' });
    if (!slot.available) return res.status(409).json({ error: 'Το slot έχει ήδη κλειστεί.' });

    await sequelize.transaction(async (t) => {
      const appointment = await Appointment.create(
        { name, phone, date, time, user_id, status: 'pending' },
        { transaction: t }
      );

      await slot.update({ available: false }, { transaction: t });

      // Email στον χρήστη
      await sendMail({
        from: `"Fade Shave Studio" <${barberEmail}>`,
        to: user.email,
        subject: 'Η κράτησή σας υποβλήθηκε',
        html: `<p>Η κράτησή σας για <strong>${date}</strong> στις <strong>${time}</strong> υποβλήθηκε.<br>Αναμένετε επιβεβαίωση από τον κουρέα.</p>`
      });

      // Email στον κουρέα
      await sendMail({
        from: `"Fade Shave Studio" <${barberEmail}>`,
        to: process.env.BARBER_EMAIL,
        subject: 'Νέο ραντεβού προς επιβεβαίωση',
        html: `<p>Νέο ραντεβού από τον <strong>${name}</strong> (${phone}) για <strong>${date}</strong> στις <strong>${time}</strong>.</p>
              <p>
                <a href="${process.env.BASE_URL}/api/appointments/accept?id=${appointment.id}">✔ Αποδοχή</a> |
                <a href="${process.env.BASE_URL}/api/appointments/reject?id=${appointment.id}">❌ Απόρριψη</a>
              </p>`
      });

      res.status(201).json({ message: 'Το ραντεβού κράτηθηκε με επιτυχία.' });
    });

  } catch (err) {
    console.error('Book appointment error:', err);
    res.status(500).json({ error: 'Σφάλμα κατά την κράτηση ραντεβού.' });
  }
};

// 📥 Λίστα ραντεβού χρήστη
const getUserAppointments = async (req, res) => {
  const userId = req.params.userId;
  
  try {
    const appointments = await Appointment.findAll({
      where: { user_id: userId },
      order: [['date', 'ASC'], ['time', 'ASC']]
    });
    res.status(200).json(appointments);
  } catch (err) {
    console.error('Error fetching user appointments:', err);
    res.status(500).json({ error: 'Αδυναμία ανάκτησης ραντεβού.' });
  }
};

// ✔ Αποδοχή ραντεβού
const acceptAppointment = async (req, res) => {
  const barberEmail = process.env.BARBER_EMAIL;
  const appointmentId = req.query.id;
  if (!appointmentId) return res.status(400).send('Λείπει το ID του ραντεβού.');

  try {
    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) return res.status(404).send('Το ραντεβού δεν βρέθηκε.');

    if (appointment.status === 'accepted') {
      return res.send('<p>✅ Το ραντεβού έχει ήδη αποδεχθεί.</p>');
    }

    if (appointment.status === 'rejected') {
      return res.send('<p>❌ Το ραντεβού έχει ήδη απορριφθεί και δεν μπορεί να αποδεχθεί.</p>');
    }

    await sequelize.transaction(async (t) => {
      appointment.status = 'accepted';
      await appointment.save({ transaction: t });

      const user = await User.findByPk(appointment.user_id, { transaction: t });

      if (user) {
        await sendMail({
          from: `"Fade Shave Studio" <${barberEmail}>`,
          to: user.email,
          subject: '✅ Επιβεβαίωση Ραντεβού',
          html: `<p>Το ραντεβού σας για <strong>${appointment.date}</strong> στις <strong>${appointment.time}</strong> επιβεβαιώθηκε.</p>`
        });
      }
    });

    res.send(`
      <h2>✅ Επιτυχής Αποδοχή Ραντεβού</h2>
      <p>Αποδεχτήκατε το ραντεβού του <strong>${appointment.name}</strong> (${appointment.phone}) για <strong>${appointment.date}</strong> στις <strong>${appointment.time}</strong>.</p>
    `);

  } catch (err) {
    console.error('Accept appointment error:', err);
    res.status(500).send('Σφάλμα κατά την αποδοχή.');
  }
};


// ❌ Απόρριψη ραντεβού
const rejectAppointment = async (req, res) => {
  const barberEmail = process.env.BARBER_EMAIL;
  const appointmentId = req.query.id;
  if (!appointmentId) return res.status(400).send('Λείπει το ID του ραντεβού.');

  try {
    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) return res.status(404).send('Το ραντεβού δεν βρέθηκε.');

    if (appointment.status === 'accepted') {
      return res.send('<p>❌ Δεν μπορείτε να απορρίψετε ήδη αποδεκτό ραντεβού.</p>');
    }

    if (appointment.status === 'rejected') {
      return res.send('<p>❌ Το ραντεβού έχει ήδη απορριφθεί.</p>');
    }

    await sequelize.transaction(async (t) => {
      // Επιστροφή του slot σε διαθέσιμο
      const slot = await Slot.findOne({
        where: { date: appointment.date, time: appointment.time },
        transaction: t,
        lock: t.LOCK.UPDATE
      });

      if (slot) {
        await slot.update({ available: true }, { transaction: t });
      }

      // Απόρριψη του ραντεβού
      appointment.status = 'rejected';
      await appointment.save({ transaction: t });

      // Ειδοποίηση χρήστη
      const user = await User.findByPk(appointment.user_id, { transaction: t });
      if (user) {
        await sendMail({
          from: `"Fade Shave Studio" <${barberEmail}>`,
          to: user.email,
          subject: '❌ Απόρριψη Ραντεβού',
          html: `<p>Δυστυχώς το ραντεβού σας για <strong>${appointment.date}</strong> στις <strong>${appointment.time}</strong> απορρίφθηκε.</p>`
        });
      }
    });

    res.send(`
      <h2>❌ Το ραντεβού απορρίφθηκε</h2>
      <p>Απορρίψατε το ραντεβού του <strong>${appointment.name}</strong> (${appointment.phone}) για <strong>${appointment.date}</strong> στις <strong>${appointment.time}</strong>.</p>
    `);

  } catch (err) {
    console.error('Reject appointment error:', err);
    res.status(500).send('Σφάλμα κατά την απόρριψη.');
  }
};

// 📅 Λήψη ραντεβού με βάση την ημερομηνία (και status)
const getAppointmentsByDate = async (req, res) => {
  const { date, status } = req.query;

  if (!date) return res.status(400).json({ error: 'Λείπει η ημερομηνία.' });

  const where = { date };
  if (status) where.status = status;

  try {
    const appointments = await Appointment.findAll({
      where,
      order: [['time', 'ASC']]
    });

    res.status(200).json(appointments);
  } catch (err) {
    console.error('Get appointments by date error:', err);
    res.status(500).json({ error: 'Σφάλμα βάσης δεδομένων.' });
  }
};

module.exports = {
  bookAppointment,
  getUserAppointments,
  acceptAppointment,
  rejectAppointment,
  getAppointmentsByDate
};
