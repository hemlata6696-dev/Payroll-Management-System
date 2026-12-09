const router = require('express').Router();
const db = require('../config/db');
const { auth } = require('../middleware/auth');
const { h, balance } = require('../utils');
router.get('/', auth, h(async (req, res) => {
  const one = async (sql, p = []) => (await db.query(sql, p))[0][0];
  if (req.user.role === 'employee') {
    return res.json({ leave: await balance(req.user.employee_id), pending_leaves: (await one("SELECT COUNT(*) c FROM leaves WHERE employee_id=? AND status='pending'", [req.user.employee_id])).c });
  }
  const m = new Date().toISOString().slice(0, 7);
  res.json({
    month: m,
    employees: (await one("SELECT COUNT(*) c FROM employees WHERE status='active'")).c,
    departments: (await one('SELECT COUNT(*) c FROM departments')).c,
    pending_leaves: (await one("SELECT COUNT(*) c FROM leaves WHERE status='pending'")).c,
    monthly_salary_expense: (await one("SELECT COALESCE(SUM(basic+allowances),0) s FROM employees WHERE status='active'")).s,
    payroll_total: (await one('SELECT COALESCE(SUM(net),0) s FROM payroll WHERE month=?', [m])).s,
    pending_payments: (await one("SELECT COUNT(*) c FROM payroll WHERE month=? AND status='pending'", [m])).c,
    by_department: (await db.query("SELECT COALESCE(d.name,'None') name, COUNT(*) count FROM employees e LEFT JOIN departments d ON d.id=e.department_id GROUP BY d.name"))[0],
  });
}));
module.exports = router;
