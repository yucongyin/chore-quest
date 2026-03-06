const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (_req, res) => {
  res.json(db.prepare('SELECT * FROM categories ORDER BY name ASC').all());
});

router.post('/', (req, res) => {
  const { name, icon = '📋', color = '#6366f1' } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Name required' });
  const { lastInsertRowid } = db.prepare(
    'INSERT INTO categories (name, icon, color) VALUES (?,?,?)'
  ).run(name, icon, color);
  const cat = db.prepare('SELECT * FROM categories WHERE id = ?').get(lastInsertRowid);
  res.status(201).json(cat);
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
