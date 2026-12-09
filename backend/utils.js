const db = require('./config/db');
exports.h = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
exports.fail = (status, message) => { const e = new Error(message); e.status = status; throw e; };
exports.need = (b, keys) => { for (const k of keys) if (b[k] === undefined || b[k] === null || b[k] === '') exports.fail(400, `${k} is required`); };
exports.balance = async id => {
  const [[r]] = await db.query("SELECT COALESCE(SUM(days),0) used FROM leaves WHERE employee_id=? AND status='approved' AND YEAR(from_date)=YEAR(CURDATE())", [id]);
  return { total: 24, used: r.used, left: 24 - r.used };
};
