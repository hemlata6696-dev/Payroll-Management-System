const router = require('express').Router();
const db = require('../config/db');
const { auth, role } = require('../middleware/auth');
const { h, fail, need } = require('../utils');
router.use(auth);
router.get('/', h(async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const eid = req.user.role === 'employee' ? req.user.employee_id : req.query.employee_id;
  let sql = "SELECT a.*, e.name FROM attendance a JOIN employees e ON e.id=a.employee_id WHERE DATE_FORMAT(a.date,'%Y-%m')=?";
  const p = [month];
  if (eid) { sql += ' AND a.employee_id=?'; p.push(eid); }
  res.json((await db.query(sql + ' ORDER BY a.date DESC, e.name', p))[0]);
}));
router.post('/', role('admin', 'hr'), h(async (req, res) => {
  need(req.body, ['employee_id', 'date', 'status']);
  const { employee_id, date, status } = req.body, hours = Number(req.body.hours || 0);
  if (!['present', 'absent', 'holiday', 'leave'].includes(status)) fail(400, 'Invalid status');
  if (hours < 0 || hours > 24) fail(400, 'hours must be between 0 and 24');
  await db.query('INSERT INTO attendance (employee_id,date,hours,status) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE hours=VALUES(hours), status=VALUES(status)', [employee_id, date, hours, status]);
  res.status(201).json({ message: 'Saved' });
}));
module.exports = router;
