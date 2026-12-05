const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const Staff = require('../models/Staff');
const { validate } = require('../middleware/validate');
const { requireStaff } = require('../middleware/auth');
const { success, fail } = require('../utils/response');

function createRouter(env) {
  const router = express.Router();
  const staffAuth = requireStaff(env.JWT_STAFF_SECRET);

  const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 8 * 60 * 60 * 1000,
  };

  function signStaffToken(staff) {
    return jwt.sign(
      { sub: staff._id, role: staff.role, ver: staff.tokenVersion, type: 'staff' },
      env.JWT_STAFF_SECRET,
      { expiresIn: '8h' },
    );
  }

  // ---- Login ----
  const loginSchema = z.object({
    body: z.object({
      email: z.string().email().max(200),
      password: z.string().min(1).max(200),
    }),
    query: z.object({}).optional(),
    params: z.object({}),
  });

  router.post('/login', validate(loginSchema), async (req, res, next) => {
    try {
      const { email, password } = req.validated.body;
      const staff = await Staff.findOne({ email, status: 'active' }).select('+passwordHash');
      if (!staff || !staff.passwordHash) {
        return fail(res, 'Invalid credentials', 401, 'INVALID_CREDENTIALS');
      }

      const match = await bcrypt.compare(password, staff.passwordHash);
      if (!match) return fail(res, 'Invalid credentials', 401, 'INVALID_CREDENTIALS');

      staff.lastLoginAt = new Date();
      await staff.save();

      const token = signStaffToken(staff);
      res.cookie('staff_token', token, COOKIE_OPTIONS);

      return success(res, {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        isSuperAdmin: staff.isSuperAdmin,
      });
    } catch (err) { next(err); }
  });

  // ---- Logout ----
  router.post('/logout', (_req, res) => {
    res.clearCookie('staff_token', { path: '/' });
    return success(res, { loggedOut: true });
  });

  // ---- Me ----
  router.get('/me', staffAuth, async (req, res, next) => {
    try {
      const staff = await Staff.findById(req.staff.sub)
        .select('name email phone role isSuperAdmin image status')
        .populate('role', 'name permissions')
        .lean();
      if (!staff || staff.status !== 'active') {
        return fail(res, 'Account not found or inactive', 401, 'UNAUTHORIZED');
      }
      return success(res, staff);
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { createRouter };
