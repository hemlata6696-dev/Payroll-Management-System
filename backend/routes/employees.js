const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { auth, role } = require('../middleware/auth');
const { h, fail, need } = require('../utils');
router.use(auth, role('admin', 'hr'));
const F = ['name', 'email', 'phone', 'department_id', 'designation', 'join_date', 'basic', 'allowances', 'status'];
const pick = b => Object.fromEntries(F.filter(k => b[k] !== undefined).map(k => [k, b[k] === '' ? null : b[k]]));
const check = b => { if (b.basic !== undefined && !(Number(b.basic) > 0)) fail(400, 'basic must be a positive number'); if (b.allowances !== undefined && Number(b.allowances) < 0) fail(400, 'allowances cannot be negative'); };

router.get('/departments', h(async (req, res) => res.json((await db.query('SELECT * FROM departments ORDER BY name'))[0])));
router.post('/departments', h(async (req, res) => { need(req.body, ['name']); await db.query('INSERT INTO departments (name) VALUES (?)', [req.body.name]); res.status(201).json({ message: 'Added' }); }));

router.get('/', h(async (req, res) => {
  const { search = '', department_id } = req.query;
  let sql = 'SELECT e.*, d.name department FROM employees e LEFT JOIN departments d ON d.id=e.department_id WHERE (e.name LIKE ? OR e.email LIKE ? OR e.designation LIKE ?)';
  const p = Array(3).fill(`%${search}%`);
  if (department_id) { sql += ' AND e.department_id=?'; p.push(department_id); }
  res.json((await db.query(sql + ' ORDER BY e.name', p))[0]);
}));
router.get('/:id', h(async (req, res) => {
  const [[e]] = await db.query('SELECT e.*, d.name department FROM employees e LEFT JOIN departments d ON d.id=e.department_id WHERE e.id=?', [req.params.id]);
  e ? res.json(e) : fail(404, 'Employee not found');
}));
router.post('/', h(async (req, res) => {
  need(req.body, ['name', 'email', 'basic']); check(req.body);
  const pw = req.body.password || 'Welcome@123';
  if (pw.length < 8) fail(400, 'Password must be at least 8 characters');
  const c = await db.getConnection();
  try {
    await c.beginTransaction();
    const [r] = await c.query('INSERT INTO employees SET ?', [pick(req.body)]);
    await c.query('INSERT INTO users (email,password,role,employee_id) VALUES (?,?,?,?)', [req.body.email, await bcrypt.hash(pw, 10), 'employee', r.insertId]);
    await c.commit(); res.status(201).json({ id: r.insertId });
  } catch (e) { await c.rollback(); throw e; } finally { c.release(); }
}));
router.put('/:id', h(async (req, res) => {
  check(req.body);
  const data = pick(req.body);
  if (!Object.keys(data).length) fail(400, 'Nothing to update');
  await db.query('UPDATE employees SET ? WHERE id=?', [data, req.params.id]);
  if (data.email) await db.query('UPDATE users SET email=? WHERE employee_id=?', [data.email, req.params.id]);
  res.json({ message: 'Updated' });
}));
router.put('/:id/increment', h(async (req, res) => {
  const p = Number(req.body.percent);
  if (!(p > 0 && p <= 100)) fail(400, 'percent must be between 0 and 100');
  await db.query('UPDATE employees SET basic=ROUND(basic*(1+?/100),2) WHERE id=?', [p, req.params.id]);
  res.json({ message: 'Increment applied' });
}));
router.delete('/:id', role('admin'), h(async (req, res) => { await db.query('DELETE FROM employees WHERE id=?', [req.params.id]); res.json({ message: 'Deleted' }); }));
module.exports = router;
