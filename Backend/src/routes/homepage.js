function flattenMedia(section) {
  return section.media instanceof Map ? { ...section, media: Object.fromEntries(section.media) } : section;
}

const { storyData } = require('../config/our-story');
const express = require('express');
const { activeProductFilter, applyPublicCategoryStats } = require('../services/catalogue.service');
const HomepageSection = require('../models/HomepageSection');
const Banner = require('../models/Banner');
const Announcement = require('../models/Announcement');
const Category = require('../models/Category');
const Product = require('../models/Product');
const MetalRate = require('../models/MetalRate');
const { success } = require('../utils/response');

function createRouter(env) {
  const router = express.Router();

  router.get('/our-story', async (_req, res, next) => {
    try {
      const section = await HomepageSection.findOne({ key: 'our_story', enabled: true })
        .populate({ path: 'media.$*', select: 'checksum', match: { status: 'active', visibility: 'public', mimeType: /^image\// } })
        .lean();
      res.set('Cache-Control', 'no-store');
      return success(res, storyData(section && flattenMedia(section)));
    } catch (err) { next(err); }
  });

  router.get('/', async (_req, res, next) => {
    try {
      const [sections, banners, announcement, categories, rates, visibleProducts] = await Promise.all([
        HomepageSection.find({ enabled: true, key: { $ne: 'our_story' } })
          .populate('videos.video', 'filename mimeType variants checksum size')
          .populate('videos.poster', 'filename mimeType variants checksum')
          .populate({ path: 'media.$*', select: 'checksum', match: { visibility: 'public', status: 'active' } })
          .sort({ order: 1 })
          .lean(),
        Banner.find({ type: 'hero', published: true })
          .populate('image', 'filename mimeType variants checksum')
          .populate('layout.gemImage', 'filename mimeType variants checksum')
          .populate('layout.scatterImage', 'filename mimeType variants checksum')
          .sort({ displayOrder: 1 })
          .lean(),
        Announcement.findOne({ status: 'active' }).lean(),
        Category.find({ status: 'active', showOnHome: true, archivedAt: null })
          .select('name slug thumbImage homeImage homeTileSize displayOrder stats')
          .populate('thumbImage', 'filename mimeType variants checksum')
          .populate('homeImage', 'filename mimeType variants checksum')
          .sort({ displayOrder: 1 })
          .lean(),
        MetalRate.aggregate([
          { $sort: { metal: 1, karat: 1, effectiveFrom: -1 } },
          { $group: { _id: { metal: '$metal', karat: '$karat' }, rate: { $first: '$$ROOT' } } },
          { $replaceRoot: { newRoot: '$rate' } },
          { $sort: { metal: 1, karat: -1 } },
        ]),
        activeProductFilter(env),
      ]);

      await applyPublicCategoryStats(categories, env);
      const trending = await Product.find({ ...visibleProducts, tags: { $in: ['Bestseller', 'New'] } })
        .select('sku slug name pricePaise metalLabel tags thumbnail')
        .populate('thumbnail', 'filename mimeType variants checksum')
        .sort({ _id: 1 })
        .limit(14)
        .lean();

      return success(res, {
        announcement,
        banners,
        sections: sections.map(flattenMedia),
        categories,
        rates,
        trending,
      });
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { createRouter };
