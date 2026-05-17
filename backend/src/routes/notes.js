const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../models/db');
const { authMiddleware } = require('../middleware/auth');
const { generateNoteInsights } = require('../services/ai');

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

// GET /notes
router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const { search, tag, category, sort = 'updated', archived = 'false' } = req.query;

    let query = `SELECT * FROM notes WHERE user_id = ? AND is_archived = ?`;
    const params = [req.userId, archived === 'true' ? 1 : 0];

    if (search) {
      query += ` AND (title LIKE ? OR content LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }
    if (tag) {
      query += ` AND tags LIKE ?`;
      params.push(`%"${tag}"%`);
    }
    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }

    query += sort === 'created' ? ` ORDER BY created_at DESC` : ` ORDER BY updated_at DESC`;

    const notes = db.prepare(query).all(...params);
    res.json({ notes: notes.map(parseNote) });
  } catch (err) {
    console.error('Get notes error:', err);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// POST /notes
router.post('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const { title = 'Untitled Note', content = '', tags = [], category = 'General' } = req.body;
    const id = 'NOTE_' + uuidv4().replace(/-/g, '').substring(0, 8).toUpperCase();

    db.prepare(`
      INSERT INTO notes (id, user_id, title, content, tags, category)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, req.userId, title, content, JSON.stringify(tags), category);

    const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
    res.status(201).json({ note: parseNote(note) });
  } catch (err) {
    console.error('Create note error:', err);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// GET /notes/:id
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const note = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json({ note: parseNote(note) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// PATCH /notes/:id
router.patch('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const note = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    const { title, content, tags, category, is_archived, is_public } = req.body;
    const updates = [];
    const params = [];

    if (title !== undefined) { updates.push('title = ?'); params.push(title); }
    if (content !== undefined) { updates.push('content = ?'); params.push(content); }
    if (tags !== undefined) { updates.push('tags = ?'); params.push(JSON.stringify(tags)); }
    if (category !== undefined) { updates.push('category = ?'); params.push(category); }
    if (is_archived !== undefined) { updates.push('is_archived = ?'); params.push(is_archived ? 1 : 0); }
    if (is_public !== undefined) { updates.push('is_public = ?'); params.push(is_public ? 1 : 0); }

    updates.push('updated_at = datetime(\'now\')');
    params.push(req.params.id, req.userId);

    db.prepare(`UPDATE notes SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...params);
    const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
    res.json({ note: parseNote(updated) });
  } catch (err) {
    console.error('Update note error:', err);
    res.status(500).json({ error: 'Failed to update note' });
  }
});

// DELETE /notes/:id
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
    if (result.changes === 0) return res.status(404).json({ error: 'Note not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

// POST /notes/:id/generate-summary
router.post('/:id/generate-summary', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const note = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    const parsed = parseNote(note);
    const insights = await generateNoteInsights(parsed.title, parsed.content);

    db.prepare(`
      UPDATE notes SET
        ai_summary = ?,
        ai_action_items = ?,
        ai_suggested_title = ?,
        ai_generated_at = datetime('now'),
        updated_at = datetime('now')
      WHERE id = ?
    `).run(insights.summary, JSON.stringify(insights.action_items), insights.suggested_title, req.params.id);

    const aiUsageId = 'AI_' + uuidv4().replace(/-/g, '').substring(0, 8).toUpperCase();
    db.prepare(`INSERT INTO ai_usage (id, user_id, note_id, operation, tokens_used) VALUES (?, ?, ?, ?, ?)`)
      .run(aiUsageId, req.userId, req.params.id, 'generate-summary', insights.tokens_used);

    res.json({
      summary: insights.summary,
      action_items: insights.action_items,
      suggested_title: insights.suggested_title
    });
  } catch (err) {
    console.error('AI generate error:', err);
    res.status(500).json({ error: 'AI generation failed. Check your API key.' });
  }
});

// POST /notes/:id/share
router.post('/:id/share', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const note = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    let shareId = note.share_id;
    if (!shareId) {
      shareId = uuidv4().replace(/-/g, '').substring(0, 12);
      db.prepare('UPDATE notes SET share_id = ?, is_public = 1, updated_at = datetime(\'now\') WHERE id = ?')
        .run(shareId, req.params.id);
    } else {
      db.prepare('UPDATE notes SET is_public = 1, updated_at = datetime(\'now\') WHERE id = ?').run(req.params.id);
    }

    res.json({ share_id: shareId, share_url: `/shared/${shareId}` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate share link' });
  }
});

// GET /notes/:id/unshare
router.post('/:id/unshare', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    db.prepare('UPDATE notes SET is_public = 0, updated_at = datetime(\'now\') WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.userId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to unshare note' });
  }
});

module.exports = router;
