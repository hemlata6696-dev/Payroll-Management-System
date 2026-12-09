const router = require('express').Router();
const bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken');
const db = require('../config/db');
const { auth, role } = require('../middleware/auth');
const { h, fail, need } = require('../utils');

router.post('/login', h(async (req, res) => {
  need(req.body, ['email', 'password']);
  const [[u]] = await db.query('SELECT * FROM users WHERE email=?', [req.body.email]);
  if (!u || !(await bcrypt.compare(req.body.password, u.password))) fail(401, 'Invalid email or password');
  const user = { id: u.id, role: u.role, employee_id: u.employee_id, email: u.email };
  res.json({ token: jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '8h' }), user });
}));
router.get('/me', auth, (req, res) => res.json(req.user));
router.post('/users', auth, role('admin'), h(async (req, res) => {
  need(req.body, ['email', 'password', 'role']);
  if (!['admin', 'hr'].includes(req.body.role)) fail(400, 'role must be admin or hr');
  if (req.body.password.length < 8) fail(400, 'Password must be at least 8 characters');
  await db.query('INSERT INTO users (email,password,role) VALUES (?,?,?)', [req.body.email, await bcrypt.hash(req.body.password, 10), req.body.role]);
  res.status(201).json({ message: 'User created' });
}));
module.exports = router;
