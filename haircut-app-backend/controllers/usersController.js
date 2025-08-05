// usersController.js
const { db } = require('../db');

function getUserById(req, res) {
  const userId = req.params.id;

  db.get(
    'SELECT firstname, lastname, phone FROM users WHERE id = ?',
    [userId],
    (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      if (!row) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(row);
    }
  );
}

module.exports = {
  getUserById,
};
