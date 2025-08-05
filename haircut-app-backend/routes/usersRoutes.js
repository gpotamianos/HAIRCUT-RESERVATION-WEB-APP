const express = require('express');
const router = express.Router();
const { User } = require('../db'); // Εδώ κάνεις import το μοντέλο User που έχεις δηλώσει στο db.js

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  const userId = req.params.id;

  try {
    const user = await User.findByPk(userId, {
      attributes: ['firstname', 'phone'] // αν θες συγκεκριμένα πεδία
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Sequelize επιστρέφει instance, κάνουμε toJSON για απλό αντικείμενο
    res.json(user.toJSON());
  } catch (err) {
    console.error('❌ Database error in /api/users/:id →', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
