const jwt = require('jsonwebtoken');
const { fail } = require('../utils/response');

function requireStaff(secret) {
  return (req, res, next) => {
    const token = req.cookies?.staff_token;
    if (!token) return fail(res, 'Authentication required', 401, 'UNAUTHORIZED');

    try {
      const payload = jwt.verify(token, secret);
      if (payload.type !== 'staff') throw new Error('wrong token type');
      req.staff = payload;
      next();
    } catch (_err) {
      return fail(res, 'Invalid or expired token', 401, 'UNAUTHORIZED');
    }
  };
}

function optionalStaff(secret) {
  return (req, _res, next) => {
    const token = req.cookies?.staff_token;
    if (!token) return next();
    try {
      const payload = jwt.verify(token, secret);
      if (payload.type === 'staff') req.staff = payload;
    } catch (_e) { /* ignore */ }
    next();
  };
}

module.exports = { requireStaff, optionalStaff };
