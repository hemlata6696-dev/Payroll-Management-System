const r = n => Math.round(n * 100) / 100;
const SLABS = [[400000, 0], [800000, .05], [1200000, .1], [1600000, .15], [2000000, .2], [2400000, .25], [Infinity, .3]];
const slabTax = income => { let t = 0, prev = 0; for (const [lim, rate] of SLABS) { if (income > prev) t += (Math.min(income, lim) - prev) * rate; prev = lim; } return t; };
const tds = gross => { const taxable = Math.max(0, gross * 12 - 75000); return taxable <= 1200000 ? 0 : r(slabTax(taxable) * 1.04 / 12); };

exports.compute = async (db, emp, month, bonus = 0, other = 0) => {
  const [[a]] = await db.query(
    "SELECT COALESCE(SUM(status='absent'),0) absent, COALESCE(SUM(GREATEST(hours-8,0)),0) ot FROM attendance WHERE employee_id=? AND DATE_FORMAT(date,'%Y-%m')=?",
    [emp.id, month]);
  const basic = Number(emp.basic), allowances = Number(emp.allowances);
  const lop = r((basic + allowances) / 26 * Number(a.absent));
  const overtime = r(Number(a.ot) * (basic / 26 / 8) * 1.5);
  const gross = r(basic + allowances + bonus + overtime - lop);
  const pf = r(Math.min(basic, 15000) * 0.12);
  const esi = gross <= 21000 ? r(gross * 0.0075) : 0;
  const t = tds(gross);
  return { basic, allowances, bonus, overtime, lop, gross, pf, esi, tds: t, other_ded: other, net: r(gross - pf - esi - t - other) };
};
