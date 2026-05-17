const express = require('express');
const { getDb } = require('../models/db');

const router = express.Router();

function parseNote(note) {
  if (!note) return null;
  return {
    ...note,
    tags: JSON.parse(note.tags || '[]'),
    ai_action_items: JSON.parse(note.ai_action_items || '[]'),
    is_archived: Boolean(note.is_archived),
    is_public: Boolean(note.is_public)
  };
}

// GET /shared/:shareId
router.get('/:shareId', (req, res) => {
  try {
    const db = getDb();
    const note = db.prepare(`
      SELECT n.*, u.name as author_name
      FROM notes n
      JOIN users u ON n.user_id = u.id
      WHERE n.share_id = ? AND n.is_public = 1
    `).get(req.params.shareId);

    if (!note) {
      return res.status(404).json({ error: 'Note not found or is private' });
    }

    const parsed = parseNote(note);
    // Remove sensitive fields
    delete parsed.user_id;
    res.json({ note: parsed });
  } catch (err) {
    console.error('Shared note error:', err);
    res.status(500).json({ error: 'Failed to fetch shared note' });
  }
});

module.exports = router;
