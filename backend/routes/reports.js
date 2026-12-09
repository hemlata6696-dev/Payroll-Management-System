const router = require('express').Router();
const db = require('../config/db');
const { auth, role } = require('../middleware/auth');
const { h, fail } = require('../utils');
router.use(auth, role('admin', 'hr'));
const Q = {
  employees: "SELECT e.name, e.email, COALESCE(d.name,'-') department, e.designation, e.basic, e.allowances, e.status FROM employees e LEFT JOIN departments d ON d.id=e.department_id ORDER BY e.name",
  payroll: "SELECT e.name, p.month, p.gross, p.pf, p.esi, p.tds, p.net, p.status FROM payroll p JOIN employees e ON e.id=p.employee_id WHERE p.month=? ORDER BY e.name",
  attendance: "SELECT e.name, COALESCE(SUM(a.status='present'),0) present, COALESCE(SUM(a.status='absent'),0) absent, COALESCE(SUM(a.status='holiday'),0) holidays, COALESCE(SUM(a.status='leave'),0) on_leave, COALESCE(SUM(GREATEST(a.hours-8,0)),0) overtime_hours FROM employees e LEFT JOIN attendance a ON a.employee_id=e.id AND DATE_FORMAT(a.date,'%Y-%m')=? GROUP BY e.id, e.name ORDER BY e.name",
  tax: "SELECT e.name, p.month, p.pf, p.esi, p.tds, (p.pf+p.esi+p.tds) total_statutory FROM payroll p JOIN employees e ON e.id=p.employee_id WHERE p.month=? ORDER BY e.name",
};
router.get('/:type', h(async (req, res) => {
  const sql = Q[req.params.type];
  if (!sql) fail(404, 'Unknown report');
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  res.json((await db.query(sql, sql.includes('?') ? [month] : []))[0]);
}));
module.exports = router;
