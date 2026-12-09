const clean = v => typeof v === 'string' ? v.replace(/[<>]/g, '').trim()
  : Array.isArray(v) ? v.map(clean)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v;
module.exports = (req, res, next) => { req.body = clean(req.body); next(); };
