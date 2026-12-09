const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const User = require('../models/User');
const Order = require('../models/Order');
const { validate } = require('../middleware/validate');
const { requireStaff, requirePermission } = require('../middleware/auth');
const { success, paginated, fail } = require('../utils/response');

const PAGE_SIZE = 25;
const MAX_PAGE_SIZE = 100;
const safeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pageQuery = z.object({
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(PAGE_SIZE),
});
const EMPTY_BODY = z.any().optional();

function createRouter(env) {
  const router = express.Router();
  const staffAuth = requireStaff(env.JWT_STAFF_SECRET);
  const customerRead = [staffAuth, requirePermission('customer.view')];
  const orderRead = [staffAuth, requirePermission('order.view')];

  router.get('/customers', ...customerRead, validate(z.object({
    body: EMPTY_BODY,
    query: pageQuery.extend({ status: z.enum(['active', 'blocked', 'deleted']).optional() }).strict(),
    params: z.object({}).strict(),
  }).strict()), async (req, res, next) => {
    try {
      const { q = '', status, page, limit } = req.validated.query;
      const filter = {};
      if (status) filter.status = status;
      if (q) {
        const term = safeRegex(q);
        filter.$or = [
          { name: { $regex: term, $options: 'i' } },
          { email: { $regex: term, $options: 'i' } },
          { phone: { $regex: term, $options: 'i' } },
        ];
      }
      const [docs, total] = await Promise.all([
        User.find(filter).select('name email phone status createdAt updatedAt').sort({ createdAt: -1, _id: 1 })
          .skip((page - 1) * limit).limit(limit).lean(),
        User.countDocuments(filter),
      ]);
      return paginated(res, { docs, total, page, limit });
    } catch (error) { next(error); }
  });

  router.get('/customers/:id', ...customerRead, validate(z.object({
    body: EMPTY_BODY, query: z.object({}).strict(), params: z.object({ id: z.string() }).strict(),
  }).strict()), async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.validated.params.id)) return fail(res, 'Invalid customer ID', 400, 'INVALID_ID');
      const customer = await User.findById(req.validated.params.id)
        .select('name email phone status addresses createdAt updatedAt').lean();
      if (!customer) return fail(res, 'Customer not found', 404, 'NOT_FOUND');
      return success(res, customer);
    } catch (error) { next(error); }
  });

  router.get('/orders', ...orderRead, validate(z.object({
    body: EMPTY_BODY,
    query: pageQuery.extend({
      status: z.enum(['pending', 'confirmed', 'processing', 'out_for_delivery', 'delivered', 'cancelled', 'returned']).optional(),
      paymentStatus: z.enum(['pending', 'paid', 'failed', 'refunded', 'partially_refunded']).optional(),
    }).strict(),
    params: z.object({}).strict(),
  }).strict()), async (req, res, next) => {
    try {
      const { q = '', status, paymentStatus, page, limit } = req.validated.query;
      const filter = {};
      if (status) filter.status = status;
      if (paymentStatus) filter.paymentStatus = paymentStatus;
      if (q) {
        const term = safeRegex(q);
        filter.$or = [
          { orderNo: { $regex: term, $options: 'i' } },
          { 'customerSnapshot.name': { $regex: term, $options: 'i' } },
          { 'customerSnapshot.email': { $regex: term, $options: 'i' } },
          { 'customerSnapshot.phone': { $regex: term, $options: 'i' } },
        ];
      }
      const [docs, total] = await Promise.all([
        Order.find(filter).select('orderNo customerSnapshot.name customerSnapshot.email customerSnapshot.phone status paymentStatus totals.grandTotal currency createdAt')
          .sort({ createdAt: -1, _id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
        Order.countDocuments(filter),
      ]);
      return paginated(res, { docs, total, page, limit });
    } catch (error) { next(error); }
  });

  router.get('/orders/:id', ...orderRead, validate(z.object({
    body: EMPTY_BODY, query: z.object({}).strict(), params: z.object({ id: z.string() }).strict(),
  }).strict()), async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.validated.params.id)) return fail(res, 'Invalid order ID', 400, 'INVALID_ID');
      const order = await Order.findById(req.validated.params.id).select(
        'orderNo user customerSnapshot shippingAddress billingAddress storePickup items.product items.sku items.name items.image items.purity items.colour items.diamondQuality items.size items.qty items.unitPricePaise items.discountPaise items.taxPercent items.taxPaise items.shippingPaise items.lineTotalPaise coupon.code coupon.discountPaise giftMessage.to giftMessage.message giftMessage.from totals currency paymentMethod paymentStatus status statusHistory.status statusHistory.at statusHistory.note shipment.carrier shipment.trackingNo shipment.trackingUrl shipment.shippedAt shipment.deliveredAt invoice.number invoice.assetId invoice.issuedAt createdAt updatedAt',
      ).lean();
      if (!order) return fail(res, 'Order not found', 404, 'NOT_FOUND');
      return success(res, order);
    } catch (error) { next(error); }
  });

  return router;
}

module.exports = { createRouter, PAGE_SIZE, MAX_PAGE_SIZE };
