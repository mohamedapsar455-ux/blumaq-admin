const express = require('express');
const { publicProductFilter } = require('../services/catalogue.service');
const mongoose = require('mongoose');
const { z } = require('zod');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { validate } = require('../middleware/validate');
const { requireStaff, requirePermission } = require('../middleware/auth');
const { createCsrf } = require('../middleware/csrf');
const { withAuditedMutation } = require('../services/audit.service');
const { success, created, paginated, fail } = require('../utils/response');
const { AppError } = require('../utils/AppError');

const PRICE_RANGES = {
  u40: { $lt: 4000000 },
  u25: { $lt: 2500000 },
  '25-50': { $gte: 2500000, $lt: 5000000 },
  '50-1l': { $gte: 5000000, $lt: 10000000 },
  '1l-2l': { $gte: 10000000, $lt: 20000000 },
  '2l': { $gte: 20000000 },
};
const filterValues = z.union([z.string(), z.array(z.string()).max(20)])
  .optional().transform((value) => [].concat(value || []).filter(Boolean));

function createRouter(env) {
  const router = express.Router();
  const staffAuth = requireStaff(env.JWT_STAFF_SECRET);
  const csrf = createCsrf(env);

  const visibleProducts = publicProductFilter(env);

  // ---- Public: list products ----
  const listSchema = z.object({
    query: z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
      cat: filterValues,
      tag: filterValues,
      metal: filterValues,
      price: filterValues,
      sort: z.enum(['interleaved', 'featured', 'newest', 'new_arrivals', 'price_asc', 'price_desc', 'name']).optional(),
      q: z.string().max(200).trim().optional(),
    }),
    body: z.object({}).optional(),
    params: z.object({}),
  });

  router.get('/', validate(listSchema), async (req, res, next) => {
    try {
      const { page, limit, cat, tag, metal, price, sort, q } = req.validated.query;
      const filter = { ...visibleProducts };

      if (cat.length) {
        const categories = await Category.find({ slug: { $in: cat }, status: 'active', archivedAt: null }).select('_id').lean();
        if (!categories.length) return paginated(res, { docs: [], total: 0, page, limit });
        filter.category = { $in: categories.map(({ _id }) => _id) };
      }
      const selections = [];
      if (tag.includes('Bridal')) {
        selections.push({ $or: [{ isBridal: true }, { tags: { $in: tag } }] });
      } else if (tag.length) {
        filter.tags = { $in: tag };
      }
      if (metal.length) filter.metalLabel = { $in: metal };
      const ranges = price.filter((key) => Object.hasOwn(PRICE_RANGES, key));
      if (ranges.length) {
        selections.push({ $or: ranges.map((key) => ({ pricePaise: PRICE_RANGES[key] })) });
      }
      if (selections.length) filter.$and = selections;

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
      const arrivalOrder = [
        { $set: { newArrival: { $in: ['New', { $ifNull: ['$tags', []] }] } } },
        { $sort: { newArrival: -1, _id: 1 } },
      ];
      if ((sort === 'interleaved' || sort === 'new_arrivals') && !q) {
        const order = sort === 'new_arrivals' ? arrivalOrder : [
            { $setWindowFields: {
              partitionBy: '$category',
              sortBy: { _id: 1 },
              output: {
                position: { $documentNumber: {} },
                firstProduct: { $first: '$_id', window: { documents: ['unbounded', 'current'] } },
              },
            } },
            { $sort: { position: 1, firstProduct: 1 } },
        ];
        const [rows, total] = await Promise.all([
          Product.aggregate([
            { $match: filter },
            ...order,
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
        const candidates = sort === 'new_arrivals'
          ? Product.aggregate([{ $match: filter }, ...arrivalOrder,
            { $project: { name: 1, sku: 1, category: 1, metalLabel: 1, tags: 1, isBridal: 1 } }]).cursor()
          : Product.find(filter).select('name sku category metalLabel tags isBridal').sort(sortOrder).lean().cursor();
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

  router.get('/facets', async (_req, res, next) => {
    try {
      const priceFacets = Object.fromEntries(Object.entries(PRICE_RANGES).map(([key, range]) => [
        key, [{ $match: { pricePaise: range } }, { $count: 'count' }],
      ]));
      const [facets] = await Product.aggregate([
        { $match: visibleProducts },
        { $facet: {
          ...priceFacets,
          metal: [{ $group: { _id: '$metalLabel', count: { $sum: 1 } } }],
          tag: [{ $project: { tags: { $setUnion: [
            { $ifNull: ['$tags', []] }, { $cond: ['$isBridal', ['Bridal'], []] },
          ] } } },
            { $unwind: '$tags' }, { $group: { _id: '$tags', count: { $sum: 1 } } }],
        } },
      ]);
      const counts = (items) => Object.fromEntries(items.map(({ _id, count }) => [_id, count]));
      return success(res, {
        price: Object.fromEntries(Object.keys(PRICE_RANGES).map((key) => [key, facets[key][0]?.count ?? 0])),
        metal: counts(facets.metal),
        tag: counts(facets.tag),
      });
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
  router.get('/admin/list', staffAuth, requirePermission('product.view'), async (req, res, next) => {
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

  router.post('/', staffAuth, requirePermission('product.create'), csrf.session, validate(createSchema), async (req, res, next) => {
    try {
      const data = req.validated.body;
      const product = await withAuditedMutation(req, { action: 'product.create', entity: 'product' }, async (session) => {
        const category = await Category.findOneAndUpdate(
          { _id: data.category, status: 'active', archivedAt: null },
          { $inc: { relationshipVersion: 1 } },
          { returnDocument: 'after', session },
        );
        if (!category) return null;
        const [createdProduct] = await Product.create([{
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
        }], { session });
        return createdProduct;
      });
      if (!product) return fail(res, 'Category is missing, inactive, or archived', 400, 'INVALID_CATEGORY');
      return created(res, product);
    } catch (err) { next(err); }
  });

  // ---- Admin: update product ----
  router.put('/:id', staffAuth, requirePermission('product.update'), csrf.session, async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return fail(res, 'Invalid product ID', 400, 'INVALID_ID');
      }
      const product = await withAuditedMutation(req, { action: 'product.update', entity: 'product' }, async (session) => {
        if (Object.hasOwn(req.body, 'category')) {
          if (!mongoose.Types.ObjectId.isValid(req.body.category)) return null;
          const category = await Category.findOneAndUpdate(
            { _id: req.body.category, status: 'active', archivedAt: null },
            { $inc: { relationshipVersion: 1 } },
            { returnDocument: 'after', session },
          );
          if (!category) return null;
        }
        return Product.findByIdAndUpdate(
          req.params.id, { $set: req.body }, { returnDocument: 'after', runValidators: true, session },
        );
      });
      if (!product) return fail(res, 'Product not found', 404, 'NOT_FOUND');
      return success(res, product);
    } catch (err) { next(err); }
  });

  // ---- Admin: archive product ----
  router.delete('/:id', staffAuth, requirePermission('product.archive'), csrf.session, async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return fail(res, 'Invalid product ID', 400, 'INVALID_ID');
      }
      const product = await withAuditedMutation(req, { action: 'product.archive', entity: 'product' }, (session) => Product.findByIdAndUpdate(
        req.params.id, { archivedAt: new Date(), archivedBy: req.staff.sub, status: 'archived', }, { returnDocument: 'after', session },
      ));
      if (!product) return fail(res, 'Product not found', 404, 'NOT_FOUND');
      return success(res, { archived: true, sku: product.sku });
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { createRouter };
