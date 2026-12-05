const express = require('express');
const { publicProductFilter, applyPublicCategoryStats } = require('../services/catalogue.service');
const mongoose = require('mongoose');
const { z } = require('zod');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { validate } = require('../middleware/validate');
const { requireStaff } = require('../middleware/auth');
const { success, created, paginated, fail } = require('../utils/response');

function createRouter(env) {
  const router = express.Router();
  const staffAuth = requireStaff(env.JWT_STAFF_SECRET);
  const visibleProducts = publicProductFilter(env);

  // ---- Public: list categories ----
  router.get('/', async (_req, res, next) => {
    try {
      const docs = await Category.find({ status: 'active', archivedAt: null })
        .select('name slug thumbImage bannerImage homeImage lifestyleImage reelVideo homeTileSize displayOrder showOnHome stats featuredProducts')
        .populate({
          path: 'featuredProducts',
          match: visibleProducts,
          select: 'name slug thumbnail',
        })
        .populate('thumbImage', 'filename mimeType variants')
        .populate('bannerImage', 'filename mimeType variants')
        .populate('homeImage', 'filename mimeType variants')
        .populate('lifestyleImage', 'filename mimeType variants')
        .sort({ displayOrder: 1 })
        .lean();
      await applyPublicCategoryStats(docs, env);
      return success(res, docs);
    } catch (err) { next(err); }
  });

  // ---- Public: single category with paginated products ----
  router.get('/:slug', async (req, res, next) => {
    try {
      const category = await Category.findOne({ slug: req.params.slug, status: 'active', archivedAt: null })
        .select('-featuredProducts')
        .populate('bannerImage', 'filename mimeType variants')
        .populate('lifestyleImage', 'filename mimeType variants')
        .lean();

      if (!category) return fail(res, 'Category not found', 404, 'NOT_FOUND');

      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
      const pFilter = { ...visibleProducts, category: category._id };

      const [products, total] = await Promise.all([
        Product.find(pFilter)
          .select('sku slug name pricePaise compareAtPaise metalLabel tags isBridal thumbnail')
          .populate('thumbnail', 'filename mimeType variants')
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Product.countDocuments(pFilter),
      ]);

      await applyPublicCategoryStats([category], env);
      return success(res, {
        category,
        products: { docs: products, total, page, limit, pages: Math.ceil(total / limit) },
      });
    } catch (err) { next(err); }
  });

  // ---- Admin: list all categories ----
  router.get('/admin/list', staffAuth, async (_req, res, next) => {
    try {
      const docs = await Category.find({ archivedAt: null })
        .sort({ displayOrder: 1 })
        .lean();
      return success(res, docs);
    } catch (err) { next(err); }
  });

  // ---- Admin: create category ----
  const createSchema = z.object({
    body: z.object({
      name: z.string().min(1).max(100),
      slug: z.string().min(1).max(100),
    }),
    query: z.object({}).optional(),
    params: z.object({}),
  });

  router.post('/', staffAuth, validate(createSchema), async (req, res, next) => {
    try {
      const { name, slug } = req.validated.body;
      const doc = await Category.create({ name, slug: slug.toLowerCase() });
      return created(res, doc);
    } catch (err) { next(err); }
  });

  // ---- Admin: update category ----
  router.put('/:id', staffAuth, async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return fail(res, 'Invalid category ID', 400, 'INVALID_ID');
      }
      const doc = await Category.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { returnDocument: 'after', runValidators: true },
      );
      if (!doc) return fail(res, 'Category not found', 404, 'NOT_FOUND');
      return success(res, doc);
    } catch (err) { next(err); }
  });

  // ---- Admin: archive category ----
  router.delete('/:id', staffAuth, async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return fail(res, 'Invalid category ID', 400, 'INVALID_ID');
      }
      const doc = await Category.findByIdAndUpdate(
        req.params.id,
        { archivedAt: new Date(), archivedBy: req.staff.sub, status: 'inactive' },
        { returnDocument: 'after' },
      );
      if (!doc) return fail(res, 'Category not found', 404, 'NOT_FOUND');
      return success(res, { archived: true, slug: doc.slug });
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { createRouter };
