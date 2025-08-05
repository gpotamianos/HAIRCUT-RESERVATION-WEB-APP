const nodemailer = require('nodemailer');

console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '****' : null);
console.log('BARBER_EMAIL:', process.env.BARBER_EMAIL);

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendMail = ({ from, to, subject, html }) => {
  return transporter.sendMail({ from, to, subject, html });
};

module.exports = sendMail;
