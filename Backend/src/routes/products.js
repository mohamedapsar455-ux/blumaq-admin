const express = require('express');
const { publicProductFilter } = require('../services/catalogue.service');
const mongoose = require('mongoose');
const { z } = require('zod');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { validate } = require('../middleware/validate');
const { requireStaff } = require('../middleware/auth');
const { success, created, paginated, fail } = require('../utils/response');
const { AppError } = require('../utils/AppError');

function createRouter(env) {
  const router = express.Router();
  const staffAuth = requireStaff(env.JWT_STAFF_SECRET);

  const visibleProducts = publicProductFilter(env);

  // ---- Public: list products ----
  const listSchema = z.object({
    query: z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
      cat: z.string().optional(),
      tag: z.string().optional(),
      metal: z.string().optional(),
      price: z.string().optional(),
      sort: z.enum(['interleaved', 'featured', 'newest', 'price_asc', 'price_desc', 'name']).optional(),
      q: z.string().max(200).trim().optional(),
    }),
    body: z.object({}).optional(),
    params: z.object({}),
  });

  router.get('/', validate(listSchema), async (req, res, next) => {
    try {
      const { page, limit, cat, tag, metal, price, sort, q } = req.validated.query;
      const filter = { ...visibleProducts };

      if (cat) {
        const category = await Category.findOne({ slug: cat, status: 'active', archivedAt: null });
        if (category) filter.category = category._id;
        else return paginated(res, { docs: [], total: 0, page, limit });
      }
      if (tag) filter.tags = tag;
      if (metal) filter.metalLabel = metal;
      if (price) {
        const ranges = {
          'u40': { pricePaise: { $lt: 4000000 } },
          'u25': { pricePaise: { $lt: 2500000 } },
          '25-50': { pricePaise: { $gte: 2500000, $lt: 5000000 } },
          '50-1l': { pricePaise: { $gte: 5000000, $lt: 10000000 } },
          '1l-2l': { pricePaise: { $gte: 10000000, $lt: 20000000 } },
          '2l': { pricePaise: { $gte: 20000000 } },
        };
        if (ranges[price]) Object.assign(filter, ranges[price]);
      }

      const sortMap = {
        featured: { _id: 1 },
        interleaved: { _id: 1 },
        newest: { createdAt: -1 },
        price_asc: { pricePaise: 1 },
        price_desc: { pricePaise: -1 },
        name: { name: 1 },
      };
      const sortOrder = { ...sortMap[sort || (q ? 'featured' : 'newest')], _id: 1 };
      const offset = (page - 1) * limit;
      const fields = 'sku slug name pricePaise compareAtPaise metalLabel metalColour tags isBridal images thumbnail category';
      if (sort === 'interleaved' && !q) {
        const [rows, total] = await Promise.all([
          Product.aggregate([
            { $match: filter },
            { $setWindowFields: {
              partitionBy: '$category',
              sortBy: { _id: 1 },
              output: {
                position: { $documentNumber: {} },
                firstProduct: { $first: '$_id', window: { documents: ['unbounded', 'current'] } },
              },
            } },
            { $sort: { position: 1, firstProduct: 1 } },
            { $skip: offset },
            { $limit: limit },
            { $project: { _id: 1 } },
          ]),
          Product.countDocuments(filter),
        ]);
        const found = await Product.find({ ...filter, _id: { $in: rows.map(({ _id }) => _id) } })
          .select(fields).populate('thumbnail', 'filename mimeType variants').lean();
        const byId = new Map(found.map((product) => [String(product._id), product]));
        return paginated(res, { docs: rows.map(({ _id }) => byId.get(String(_id))).filter(Boolean), total, page, limit });
      }

      if (q) {
        const normalize = (value) => value.toLowerCase().replace(/s\b/g, '');
        const needle = normalize(q);
        const categories = await Category.find().select('name').lean();
        const names = new Map(categories.map(({ _id, name }) => [String(_id), name]));
        const candidates = Product.find(filter).select('name sku category metalLabel tags isBridal')
          .sort(sortOrder).lean().cursor();
        const ids = [];
        let total = 0;

        for await (const product of candidates) {
          const value = normalize([
            product.name, product.sku, names.get(String(product.category)),
            product.metalLabel, ...(product.tags || []), product.isBridal ? 'bridal' : '',
          ].join(' '));
          if (!value.includes(needle)) continue;
          if (total >= offset && ids.length < limit) ids.push(product._id);
          total++;
        }

        const found = await Product.find({ ...filter, _id: { $in: ids } }).select(fields)
          .populate('thumbnail', 'filename mimeType variants').lean();
        const byId = new Map(found.map((product) => [String(product._id), product]));
        return paginated(res, { docs: ids.map((id) => byId.get(String(id))).filter(Boolean), total, page, limit });
      }

      const [docs, total] = await Promise.all([
        Product.find(filter)
          .select(fields)
          .populate('thumbnail', 'filename mimeType variants')
          .sort(sortOrder)
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Product.countDocuments(filter),
      ]);

      return paginated(res, { docs, total, page, limit });
    } catch (err) { next(err); }
  });

  // ---- Public: single product ----
  router.get('/:slugOrCode', async (req, res, next) => {
    try {
      const key = req.params.slugOrCode;
      const filter = {
        $or: [{ slug: key.toLowerCase() }, { sku: key.toUpperCase() }],
        ...visibleProducts,
      };

      const product = await Product.findOne(filter)
        .populate('category', 'name slug lifestyleImage reelVideo')
        .populate('images.asset', 'filename mimeType variants width height')
        .populate('thumbnail', 'filename mimeType variants')
        .lean();

      if (!product) return fail(res, 'Product not found', 404, 'NOT_FOUND');
      return success(res, product);
    } catch (err) { next(err); }
  });

  // ---- Admin: list all products ----
  router.get('/admin/list', staffAuth, async (req, res, next) => {
    try {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
      const filter = { archivedAt: null };

      if (req.query.status) filter.status = req.query.status;
      if (req.query.cat) {
        const c = await Category.findOne({ slug: req.query.cat });
        if (c) filter.category = c._id;
      }

      const [docs, total] = await Promise.all([
        Product.find(filter)
          .select('sku slug name pricePaise status verification priceVerification category tags createdAt')
          .populate('category', 'name slug')
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Product.countDocuments(filter),
      ]);
      return paginated(res, { docs, total, page, limit });
    } catch (err) { next(err); }
  });

  // ---- Admin: create product ----
  const createSchema = z.object({
    body: z.object({
      sku: z.string().min(1).max(50),
      name: z.string().min(1).max(200),
      category: z.string().min(1),
      metalLabel: z.string().optional(),
      pricePaise: z.number().int().min(0).optional(),
      shortDescription: z.string().max(500).optional(),
    }),
    query: z.object({}).optional(),
    params: z.object({}),
  });

  router.post('/', staffAuth, validate(createSchema), async (req, res, next) => {
    try {
      const data = req.validated.body;
      const category = await Category.findById(data.category);
      if (!category) return fail(res, 'Category not found', 400, 'INVALID_CATEGORY');

      const product = await Product.create({
        sku: data.sku.toUpperCase(),
        slug: data.sku.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: data.name,
        category: category._id,
        metalLabel: data.metalLabel,
        pricePaise: data.pricePaise || 0,
        shortDescription: data.shortDescription,
        status: 'draft',
        verification: 'pending',
        priceVerification: 'pending',
      });
      return created(res, product);
    } catch (err) { next(err); }
  });

  // ---- Admin: update product ----
  router.put('/:id', staffAuth, async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return fail(res, 'Invalid product ID', 400, 'INVALID_ID');
      }
      const product = await Product.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { returnDocument: 'after', runValidators: true },
      );
      if (!product) return fail(res, 'Product not found', 404, 'NOT_FOUND');
      return success(res, product);
    } catch (err) { next(err); }
  });

  // ---- Admin: archive product ----
  router.delete('/:id', staffAuth, async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return fail(res, 'Invalid product ID', 400, 'INVALID_ID');
      }
      const product = await Product.findByIdAndUpdate(
        req.params.id,
        { archivedAt: new Date(), archivedBy: req.staff.sub, status: 'archived' },
        { returnDocument: 'after' },
      );
      if (!product) return fail(res, 'Product not found', 404, 'NOT_FOUND');
      return success(res, { archived: true, sku: product.sku });
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { createRouter };
