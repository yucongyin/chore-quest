const express = require('express');
const router = express.Router();
const db = require('../database');

const TICKET_SELECT = `
  SELECT t.*,
    u.name  AS assignee_name,  u.avatar AS assignee_avatar, u.color AS assignee_color,
    c.name  AS category_name,  c.icon   AS category_icon,   c.color  AS category_color
  FROM tickets t
  LEFT JOIN users u ON t.assignee_id = u.id
  LEFT JOIN categories c ON t.category_id = c.id
`;

function getTicket(id) {
  return db.prepare(`${TICKET_SELECT} WHERE t.id = ?`).get(id);
}

// ── List ──────────────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  const { status, assignee_id, category_id, priority } = req.query;
  let q = `${TICKET_SELECT} WHERE 1=1`;
  const p = [];
  if (status)      { q += ' AND t.status = ?';      p.push(status); }
  if (assignee_id) { q += ' AND t.assignee_id = ?'; p.push(assignee_id); }
  if (category_id) { q += ' AND t.category_id = ?'; p.push(category_id); }
  if (priority)    { q += ' AND t.priority = ?';    p.push(priority); }
  q += ' ORDER BY t.created_at DESC';
  res.json(db.prepare(q).all(...p));
});

// ── Single ────────────────────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  const ticket = getTicket(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  const comments = db.prepare(`
    SELECT co.*, u.name AS user_name, u.avatar AS user_avatar, u.color AS user_color
    FROM comments co LEFT JOIN users u ON co.user_id = u.id
    WHERE co.ticket_id = ? ORDER BY co.created_at ASC
  `).all(req.params.id);
  res.json({ ...ticket, comments });
});

// ── Create ────────────────────────────────────────────────────────────────────
router.post('/', (req, res) => {
  const {
    title, description, status = 'todo', priority = 'medium',
    category_id, assignee_id, story_points = 1, due_date,
    is_recurring = 0, recurrence,
  } = req.body;
  if (!title?.trim()) return res.status(400).json({ error: 'Title required' });

  const { lastInsertRowid } = db.prepare(`
    INSERT INTO tickets
      (title, description, status, priority, category_id, assignee_id, story_points, due_date, is_recurring, recurrence)
    VALUES (?,?,?,?,?,?,?,?,?,?)
  `).run(title, description, status, priority, category_id ?? null, assignee_id ?? null,
         story_points, due_date ?? null, is_recurring, recurrence ?? null);

  const ticket = getTicket(lastInsertRowid);
  req.io.emit('ticket:created', ticket);
  res.status(201).json(ticket);
});

// ── Update ────────────────────────────────────────────────────────────────────
router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const fields = [
    'title', 'description', 'status', 'priority',
    'category_id', 'assignee_id', 'story_points',
    'due_date', 'is_recurring', 'recurrence',
  ];
  const merged = {};
  fields.forEach(f => { merged[f] = req.body[f] !== undefined ? req.body[f] : existing[f]; });

  const beingCompleted = existing.status !== 'done' && merged.status === 'done';
  const beingReopened  = existing.status === 'done'  && merged.status !== 'done';
  const completed_at   = beingCompleted ? new Date().toISOString()
                       : beingReopened  ? null
                       : existing.completed_at;

  db.prepare(`
    UPDATE tickets SET
      title=?, description=?, status=?, priority=?, category_id=?, assignee_id=?,
      story_points=?, due_date=?, is_recurring=?, recurrence=?,
      completed_at=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=?
  `).run(
    merged.title, merged.description, merged.status, merged.priority,
    merged.category_id ?? null, merged.assignee_id ?? null,
    merged.story_points, merged.due_date ?? null,
    merged.is_recurring, merged.recurrence ?? null,
    completed_at, req.params.id,
  );

  if (beingCompleted && merged.assignee_id) {
    awardXP(merged.assignee_id, (merged.story_points || 1) * 10, req.io);
  }

  const ticket = getTicket(req.params.id);
  req.io.emit('ticket:updated', ticket);
  res.json(ticket);
});

// ── Delete ────────────────────────────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT id FROM tickets WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM tickets WHERE id = ?').run(req.params.id);
  req.io.emit('ticket:deleted', { id: +req.params.id });
  res.json({ success: true });
});

// ── Comments ──────────────────────────────────────────────────────────────────
router.post('/:id/comments', (req, res) => {
  const { user_id, content } = req.body;
  if (!content?.trim()) return res.status(400).json({ error: 'Content required' });
  const { lastInsertRowid } = db.prepare(
    'INSERT INTO comments (ticket_id, user_id, content) VALUES (?,?,?)'
  ).run(req.params.id, user_id ?? null, content);

  const comment = db.prepare(`
    SELECT co.*, u.name AS user_name, u.avatar AS user_avatar, u.color AS user_color
    FROM comments co LEFT JOIN users u ON co.user_id = u.id
    WHERE co.id = ?
  `).get(lastInsertRowid);

  req.io.emit('comment:created', { ticket_id: +req.params.id, comment });
  res.status(201).json(comment);
});

// ── Helpers ───────────────────────────────────────────────────────────────────
const LEVELS = [0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 5000];
function calculateLevel(xp) {
  for (let i = LEVELS.length - 1; i >= 0; i--) if (xp >= LEVELS[i]) return i + 1;
  return 1;
}

function awardXP(userId, amount, io) {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) return;

  const today     = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 864e5).toISOString().split('T')[0];
  const newXP     = user.xp + amount;
  const newLevel  = calculateLevel(newXP);
  const leveledUp = newLevel > user.level;
  const newStreak = user.last_activity === yesterday ? user.streak + 1
                  : user.last_activity === today    ? user.streak
                  : 1;

  db.prepare('UPDATE users SET xp=?, level=?, streak=?, last_activity=? WHERE id=?')
    .run(newXP, newLevel, newStreak, today, userId);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  io.emit('user:updated', { user: updated, xpGained: amount, leveledUp });
}

module.exports = router;
