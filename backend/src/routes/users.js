const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (_req, res) => {
  res.json(db.prepare('SELECT * FROM users ORDER BY xp DESC').all());
});

router.get('/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json(user);
});

router.post('/', (req, res) => {
  const { name, avatar = '🧹', color = '#6366f1' } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Name required' });
  const { lastInsertRowid } = db.prepare(
    'INSERT INTO users (name, avatar, color) VALUES (?,?,?)'
  ).run(name, avatar, color);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(lastInsertRowid);
  req.io.emit('user:created', user);
  res.status(201).json(user);
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  const { name, avatar, color } = req.body;
  db.prepare('UPDATE users SET name=?, avatar=?, color=? WHERE id=?').run(
    name ?? existing.name,
    avatar ?? existing.avatar,
    color ?? existing.color,
    req.params.id,
  );
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  req.io.emit('user:updated', { user });
  res.json(user);
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  req.io.emit('user:deleted', { id: +req.params.id });
  res.json({ success: true });
});

module.exports = router;
