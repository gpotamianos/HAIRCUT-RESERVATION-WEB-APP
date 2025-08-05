// db.js
const { DataTypes } = require('sequelize');
const sequelize = require('./config/database'); // 👉 import από config

const User = require('./models/user');
const Appointment = require('./models/appointment');
const Slot = require('./models/slot');

// Ορίζουμε associations
User.hasMany(Appointment, { foreignKey: 'user_id' });
Appointment.belongsTo(User, { foreignKey: 'user_id' });

async function initDb() {
  await sequelize.sync({ alter: true });
  console.log('✅ Βάση δεδομένων συγχρονίστηκε');
}

module.exports = {
  sequelize,
  initDb,
  User,
  Appointment,
  Slot,
};
