const express = require('express');
const router = express.Router();
const db = require('../database');

// ── Helpers ───────────────────────────────────────────────────────────────────
function byUser(since) {
  return db.prepare(`
    SELECT u.id, u.name, u.avatar, u.color,
      COUNT(t.id) AS completed, SUM(t.story_points) AS points
    FROM tickets t JOIN users u ON t.assignee_id = u.id
    WHERE t.status='done' AND t.completed_at >= ?
    GROUP BY u.id ORDER BY points DESC
  `).all(since);
}

function byCategory(since) {
  return db.prepare(`
    SELECT c.id, c.name, c.icon, c.color,
      COUNT(t.id) AS completed, SUM(t.story_points) AS points
    FROM tickets t JOIN categories c ON t.category_id = c.id
    WHERE t.status='done' AND t.completed_at >= ?
    GROUP BY c.id ORDER BY points DESC
  `).all(since);
}

function byPriority(since) {
  return db.prepare(`
    SELECT priority, COUNT(*) AS completed, SUM(story_points) AS points
    FROM tickets WHERE status='done' AND completed_at >= ?
    GROUP BY priority
  `).all(since);
}

// ── Weekly (last 7 days, grouped by day) ─────────────────────────────────────
router.get('/weekly', (_req, res) => {
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const timeline = db.prepare(`
    SELECT DATE(completed_at) AS date,
      COUNT(*) AS completed, SUM(story_points) AS points
    FROM tickets WHERE status='done' AND completed_at >= ?
    GROUP BY DATE(completed_at) ORDER BY date ASC
  `).all(since);
  res.json({ timeline, byUser: byUser(since), byCategory: byCategory(since), byPriority: byPriority(since) });
});

// ── Monthly (last 30 days, grouped by week) ───────────────────────────────────
router.get('/monthly', (_req, res) => {
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const timeline = db.prepare(`
    SELECT STRFTIME('%Y-W%W', completed_at) AS week,
      MIN(DATE(completed_at)) AS week_start,
      COUNT(*) AS completed, SUM(story_points) AS points
    FROM tickets WHERE status='done' AND completed_at >= ?
    GROUP BY week ORDER BY week ASC
  `).all(since);
  res.json({ timeline, byUser: byUser(since), byCategory: byCategory(since), byPriority: byPriority(since) });
});

// ── Annual (last 365 days, grouped by month) ──────────────────────────────────
router.get('/annual', (_req, res) => {
  const since = new Date(Date.now() - 365 * 864e5).toISOString();
  const timeline = db.prepare(`
    SELECT STRFTIME('%Y-%m', completed_at) AS month,
      COUNT(*) AS completed, SUM(story_points) AS points
    FROM tickets WHERE status='done' AND completed_at >= ?
    GROUP BY month ORDER BY month ASC
  `).all(since);
  res.json({ timeline, byUser: byUser(since), byCategory: byCategory(since), byPriority: byPriority(since) });
});

// ── Overview stats ────────────────────────────────────────────────────────────
router.get('/overview', (_req, res) => {
  const total     = db.prepare("SELECT COUNT(*) AS c FROM tickets").get().c;
  const done      = db.prepare("SELECT COUNT(*) AS c FROM tickets WHERE status='done'").get().c;
  const inProg    = db.prepare("SELECT COUNT(*) AS c FROM tickets WHERE status='in_progress'").get().c;
  const overdue   = db.prepare(`
    SELECT COUNT(*) AS c FROM tickets
    WHERE status != 'done' AND due_date IS NOT NULL AND due_date < DATE('now')
  `).get().c;
  const topUser   = db.prepare(`
    SELECT u.name, u.avatar, COUNT(t.id) AS completed
    FROM tickets t JOIN users u ON t.assignee_id = u.id
    WHERE t.status='done' GROUP BY u.id ORDER BY completed DESC LIMIT 1
  `).get();
  const thisWeek  = db.prepare(`
    SELECT COUNT(*) AS c FROM tickets
    WHERE status='done' AND completed_at >= DATE('now','-7 days')
  `).get().c;
  res.json({ total, done, inProg, overdue, topUser, thisWeek });
});

module.exports = router;
