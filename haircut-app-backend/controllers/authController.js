//     authController.js
const { User } = require('../db');
const bcrypt = require('bcrypt');
const sendMail = require('../mailer');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');

const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

const login = async (req, res) => {
  const { instagramUsername, password } = req.body;
  console.log('Login attempt:', instagramUsername);

  // 👤 Admin login
  if (instagramUsername === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    console.log('Admin login success');

    const token = jwt.sign(
      { username: ADMIN_USERNAME, isAdmin: true },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.json({
      message: '✅ Επιτυχής σύνδεση ως admin',
      isAdmin: true,
      username: ADMIN_USERNAME,
      token
    });
  }

  try {
    const user = await User.findOne({ where: { instagramUsername } });
    if (!user) {
      console.log('User not found');
      return res.status(401).json({ message: 'Λάθος στοιχεία σύνδεσης' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      console.log('Password mismatch');
      return res.status(401).json({ message: 'Λάθος στοιχεία σύνδεσης' });
    }

    // ✅ ΕΛΕΓΧΟΣ ΝΕΟΥ ΠΕΔΙΟΥ status
    if (user.status === 'pending') {
      console.log('User pending approval');
      return res.status(403).json({ message: 'Ο λογαριασμός σας εκκρεμεί προς έγκριση.' });
    }

    if (user.status === 'rejected') {
      console.log('User was rejected');
      return res.status(403).json({ message: 'Η αίτησή σας απορρίφθηκε.' });
    }

    if (user.status !== 'approved') {
      console.log('Invalid status');
      return res.status(403).json({ message: 'Ο λογαριασμός δεν είναι ενεργός.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.instagramUsername, isAdmin: false },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    console.log('Login success for user:', instagramUsername);
    res.json({
      user_id: user.id,
      username: user.instagramUsername,
      status: user.status,
      isAdmin: false,
      token
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Σφάλμα στο server' });
  }
};

const register = async (req, res) => {
  const { firstname, lastname, email, instagramUsername, phone, password } = req.body;
  console.log('🟢 Register ξεκίνησε');
  console.log('➡️ Στοιχεία:', req.body);

  if (!firstname || !lastname || !email || !instagramUsername || !phone || !password) {
    console.log('❌ Λείπουν πεδία');
    return res.status(400).json({ error: 'Συμπληρώστε όλα τα πεδία.' });
  }

  try {
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { instagramUsername },
          { email }
        ]
      }
    });

    if (existingUser) {
      console.log('❌ Ήδη υπάρχει χρήστης με ίδιο username ή email');
      return res.status(400).json({ error: 'Το username ή το email χρησιμοποιείται ήδη.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('🔐 Κωδικός κρυπτογραφήθηκε');

    const newUser = await User.create({
      firstname,
      lastname,
      email,
      instagramUsername,
      phone,
      password: hashedPassword,
      approved: false
    });

    console.log('✅ Χρήστης προστέθηκε με ID:', newUser.id);

    const respondSecret = process.env.RESPOND_SECRET || 'simple_secret'; // Πρόσθεσε το .env αν δεν υπάρχει

    const approveLink = `${process.env.BASE_URL}/admin/respond/approve/${newUser.id}?secret=${respondSecret}`;
    const rejectLink = `${process.env.BASE_URL}/admin/respond/reject/${newUser.id}?secret=${respondSecret}`;

    await sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.BARBER_EMAIL,
      subject: 'Νέος Χρήστης – Έγκριση ή Απόρριψη',
      html: `
        <h2>Νέος Χρήστης</h2>
        <p><strong>Όνομα:</strong> ${firstname}</p>
        <p><strong>Επώνυμο:</strong> ${lastname}</p>
        <p><strong>Instagram:</strong> ${instagramUsername}</p>
        <br/>
        <a href="${approveLink}">✅ Αποδοχή</a> &nbsp; | &nbsp;
        <a href="${rejectLink}">❌ Απόρριψη</a>
      `
    });

    await sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Εγγραφή Καταχωρήθηκε',
      html: `Καλησπέρα ${firstname},<br/>Η εγγραφή σας καταχωρήθηκε και περιμένει έγκριση.`
    });

    return res.status(201).json({ message: 'Η εγγραφή έγινε. Περιμένει έγκριση.' });

  } catch (err) {
    console.log('❌ Σφάλμα στο register:', err);
    return res.status(500).json({ error: 'Σφάλμα κατά την εγγραφή.' });
  }
};

module.exports = { login, register };
