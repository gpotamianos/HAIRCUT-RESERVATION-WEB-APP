// utils/deleteSlots.js
const Slot = require('../models/slot'); // ή όπου ακριβώς είναι το μοντέλο σου
const { Op } = require('sequelize');

async function deleteOldSlots() {
  try {
    const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"

    const deletedCount = await Slot.destroy({
      where: {
        date: {
          [Op.lt]: today, // ημερομηνίες πριν από σήμερα
        },
      },
    });

    console.log(`🗑️ Διαγράφηκαν ${deletedCount} παλιά slots.`);
  } catch (error) {
    console.error('❌ Σφάλμα κατά τη διαγραφή slots:', error);
  }
}

module.exports = deleteOldSlots;
