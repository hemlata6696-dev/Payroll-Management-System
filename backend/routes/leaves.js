const router = require('express').Router();
const db = require('../config/db');
const { auth, role } = require('../middleware/auth');
const { h, fail, need, balance } = require('../utils');
router.use(auth);
router.get('/balance', h(async (req, res) => {
  const id = req.user.role === 'employee' ? req.user.employee_id : req.query.employee_id;
  if (!id) fail(400, 'employee_id is required');
  res.json(await balance(id));
}));
router.get('/', h(async (req, res) => {
  let sql = 'SELECT l.*, e.name FROM leaves l JOIN employees e ON e.id=l.employee_id';
  const p = [];
  if (req.user.role === 'employee') { sql += ' WHERE l.employee_id=?'; p.push(req.user.employee_id); }
  res.json((await db.query(sql + ' ORDER BY l.id DESC', p))[0]);
}));
router.post('/', h(async (req, res) => {
  need(req.body, ['type', 'from_date', 'to_date']);
  const eid = req.user.role === 'employee' ? req.user.employee_id : req.body.employee_id;
  if (!eid) fail(400, 'employee_id is required');
  const days = Math.round((new Date(req.body.to_date) - new Date(req.body.from_date)) / 864e5) + 1;
  if (!(days > 0)) fail(400, 'to_date must be on or after from_date');
  const b = await balance(eid);
  if (days > b.left) fail(400, `Only ${b.left} leave days left`);
  await db.query('INSERT INTO leaves (employee_id,type,from_date,to_date,days,reason) VALUES (?,?,?,?,?,?)', [eid, req.body.type, req.body.from_date, req.body.to_date, days, req.body.reason || null]);
  res.status(201).json({ message: 'Applied' });
}));
router.put('/:id', role('admin', 'hr'), h(async (req, res) => {
  if (!['approved', 'rejected'].includes(req.body.status)) fail(400, 'status must be approved or rejected');
  await db.query("UPDATE leaves SET status=? WHERE id=? AND status='pending'", [req.body.status, req.params.id]);
  res.json({ message: 'Updated' });
}));
module.exports = router;
