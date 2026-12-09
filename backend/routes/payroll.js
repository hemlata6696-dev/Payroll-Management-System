const router = require('express').Router();
const PDF = require('pdfkit');
const db = require('../config/db');
const { auth, role } = require('../middleware/auth');
const { h, fail, need } = require('../utils');
const { compute } = require('../services/payroll');
router.use(auth);
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

router.get('/', h(async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  let sql = 'SELECT p.*, e.name, e.designation FROM payroll p JOIN employees e ON e.id=p.employee_id WHERE 1';
  const p = [];
  if (req.user.role === 'employee') { sql += ' AND p.employee_id=?'; p.push(req.user.employee_id); }
  else { sql += ' AND p.month=?'; p.push(month); }
  res.json((await db.query(sql + ' ORDER BY p.month DESC, e.name', p))[0]);
}));
router.post('/process', role('admin', 'hr'), h(async (req, res) => {
  need(req.body, ['month']);
  if (!MONTH.test(req.body.month)) fail(400, 'month must be YYYY-MM');
  const m = req.body.month;
  await db.query("DELETE FROM payroll WHERE month=? AND status='pending'", [m]);
  const [emps] = await db.query("SELECT * FROM employees WHERE status='active'");
  let n = 0;
  for (const e of emps) {
    const [[x]] = await db.query('SELECT id FROM payroll WHERE employee_id=? AND month=?', [e.id, m]);
    if (x) continue;
    await db.query('INSERT INTO payroll SET ?', [{ employee_id: e.id, month: m, ...(await compute(db, e, m)) }]);
    n++;
  }
  res.json({ message: `Processed ${n} employees` });
}));
router.put('/:id/pay', role('admin', 'hr'), h(async (req, res) => {
  await db.query("UPDATE payroll SET status='paid', paid_on=NOW() WHERE id=?", [req.params.id]);
  res.json({ message: 'Marked paid' });
}));
router.put('/:id', role('admin', 'hr'), h(async (req, res) => {
  const [[p]] = await db.query('SELECT * FROM payroll WHERE id=?', [req.params.id]);
  if (!p) fail(404, 'Not found');
  if (p.status === 'paid') fail(400, 'Paid payroll cannot be changed');
  const bonus = Number(req.body.bonus ?? p.bonus), other = Number(req.body.other_ded ?? p.other_ded);
  if (!(bonus >= 0) || !(other >= 0)) fail(400, 'Amounts must be zero or more');
  const [[e]] = await db.query('SELECT * FROM employees WHERE id=?', [p.employee_id]);
  await db.query('UPDATE payroll SET ? WHERE id=?', [await compute(db, e, p.month, bonus, other), p.id]);
  res.json({ message: 'Updated' });
}));
router.get('/:id/pdf', h(async (req, res) => {
  const [[p]] = await db.query('SELECT p.*, e.name, e.email, e.designation, d.name department FROM payroll p JOIN employees e ON e.id=p.employee_id LEFT JOIN departments d ON d.id=e.department_id WHERE p.id=?', [req.params.id]);
  if (!p) fail(404, 'Not found');
  if (req.user.role === 'employee' && req.user.employee_id !== p.employee_id) fail(403, 'Access denied');
  const doc = new PDF({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=payslip-${p.month}.pdf`);
  doc.pipe(res);
  doc.fontSize(20).text('Payslip', { align: 'center' }).fontSize(11).text(p.month, { align: 'center' }).moveDown();
  doc.text(`Employee: ${p.name}`).text(`Designation: ${p.designation || '-'}`).text(`Department: ${p.department || '-'}`).text(`Status: ${p.status}`).moveDown();
  const rows = [['Basic', p.basic], ['Allowances', p.allowances], ['Bonus', p.bonus], ['Overtime', p.overtime], ['Loss of pay', -p.lop], ['Gross', p.gross],
    ['PF', -p.pf], ['ESI', -p.esi], ['TDS', -p.tds], ['Other deductions', -p.other_ded], ['NET PAY', p.net]];
  rows.forEach(([k, v]) => { const y = doc.y; doc.text(k, 50, y).text('Rs. ' + Number(v).toFixed(2), 350, y, { width: 150, align: 'right' }); });
  doc.end();
}));
module.exports = router;
