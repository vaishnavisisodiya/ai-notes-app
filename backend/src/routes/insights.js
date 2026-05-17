const express = require('express');
const { getDb } = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /insights
router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const userId = req.userId;

    const totalNotes = db.prepare('SELECT COUNT(*) as count FROM notes WHERE user_id = ? AND is_archived = 0').get(userId).count;
    const archivedNotes = db.prepare('SELECT COUNT(*) as count FROM notes WHERE user_id = ? AND is_archived = 1').get(userId).count;
    const publicNotes = db.prepare('SELECT COUNT(*) as count FROM notes WHERE user_id = ? AND is_public = 1').get(userId).count;
    const aiUsed = db.prepare('SELECT COUNT(*) as count FROM ai_usage WHERE user_id = ?').get(userId).count;
    const totalTokens = db.prepare('SELECT SUM(tokens_used) as total FROM ai_usage WHERE user_id = ?').get(userId).total || 0;

    const recentNotes = db.prepare(`
      SELECT id, title, updated_at, tags FROM notes
      WHERE user_id = ? AND is_archived = 0
      ORDER BY updated_at DESC LIMIT 5
    `).all(userId).map(n => ({ ...n, tags: JSON.parse(n.tags || '[]') }));

    // Get all tags and count frequency
    const allNotes = db.prepare('SELECT tags FROM notes WHERE user_id = ? AND is_archived = 0').all(userId);
    const tagCounts = {};
    allNotes.forEach(n => {
      const tags = JSON.parse(n.tags || '[]');
      tags.forEach(tag => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; });
    });
    const topTags = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag, count]) => ({ tag, count }));

    // Weekly activity (last 7 days)
    const weeklyActivity = db.prepare(`
      SELECT date(updated_at) as date, COUNT(*) as count
      FROM notes WHERE user_id = ?
        AND updated_at >= datetime('now', '-7 days')
      GROUP BY date(updated_at)
      ORDER BY date ASC
    `).all(userId);

    // Fill missing days
    const activityMap = {};
    weeklyActivity.forEach(d => { activityMap[d.date] = d.count; });
    const activity = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      activity.push({ date: key, count: activityMap[key] || 0 });
    }

    // Categories breakdown
    const categories = db.prepare(`
      SELECT category, COUNT(*) as count FROM notes
      WHERE user_id = ? AND is_archived = 0
      GROUP BY category ORDER BY count DESC
    `).all(userId);

    res.json({
      stats: { totalNotes, archivedNotes, publicNotes, aiUsed, totalTokens },
      recentNotes,
      topTags,
      weeklyActivity: activity,
      categories
    });
  } catch (err) {
    console.error('Insights error:', err);
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
});

module.exports = router;
