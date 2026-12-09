const jwt = require('jsonwebtoken');
exports.auth = (req, res, next) => {
  const t = (req.headers.authorization || '').split(' ')[1];
  try { req.user = jwt.verify(t, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ message: 'Please log in' }); }
};
exports.role = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Access denied' });
