const express = require('express');
const { activeProductFilter, applyPublicCategoryStats } = require('../services/catalogue.service');
const HomepageSection = require('../models/HomepageSection');
const Banner = require('../models/Banner');
const Announcement = require('../models/Announcement');
const Category = require('../models/Category');
const Product = require('../models/Product');
const MetalRate = require('../models/MetalRate');
const { storyData } = require('../config/our-story');
const { success } = require('../utils/response');

function createRouter(env) {
  const router = express.Router();

  router.get('/our-story', async (_req, res, next) => {
    try {
      const section = await HomepageSection.findOne({ key: 'our_story', enabled: true })
        .populate({ path: 'media.$*', select: 'checksum', match: { status: 'active', visibility: 'public', mimeType: /^image\// } })
        .lean();
      const media = section?.media instanceof Map ? Object.fromEntries(section.media) : section?.media;
      res.set('Cache-Control', 'no-store');
      return success(res, storyData(section && { ...section, media }));
    } catch (err) { next(err); }
  });

  router.get('/', async (_req, res, next) => {
    try {
      const [sections, banners, announcement, categories, rates, visibleProducts, offerPopupSection] = await Promise.all([
        HomepageSection.find({ enabled: true, key: { $ne: 'offer_popup' } })
          .populate('videos.video', 'filename mimeType variants size')
          .populate('videos.poster', 'filename mimeType variants')
          .sort({ order: 1 })
          .lean(),
        Banner.find({ type: 'hero', published: true })
          .populate('image', 'filename mimeType variants')
          .populate('layout.gemImage', 'filename mimeType variants')
          .populate('layout.scatterImage', 'filename mimeType variants')
          .sort({ displayOrder: 1 })
          .lean(),
        Announcement.findOne({ status: 'active' }).lean(),
        Category.find({ status: 'active', showOnHome: true, archivedAt: null })
          .select('name slug thumbImage homeImage homeTileSize displayOrder stats')
          .populate('thumbImage', 'filename mimeType variants')
          .populate('homeImage', 'filename mimeType variants')
          .sort({ displayOrder: 1 })
          .lean(),
        MetalRate.aggregate([
          { $sort: { metal: 1, karat: 1, effectiveFrom: -1 } },
          { $group: { _id: { metal: '$metal', karat: '$karat' }, rate: { $first: '$$ROOT' } } },
          { $replaceRoot: { newRoot: '$rate' } },
          { $sort: { metal: 1, karat: -1 } },
        ]),
        activeProductFilter(env),
        HomepageSection.findOne({ key: 'offer_popup' })
          .populate({ path: 'media.$*', select: 'filename mimeType variants width height assetType', match: { assetType: 'banner', status: 'active', visibility: 'public', mimeType: /^image\// } })
          .lean(),
      ]);

      await applyPublicCategoryStats(categories, env);
      const trending = await Product.find({ ...visibleProducts, tags: { $in: ['Bestseller', 'New'] } })
        .select('sku slug name pricePaise metalLabel tags thumbnail')
        .populate('thumbnail', 'filename mimeType variants')
        .sort({ _id: 1 })
        .limit(14)
        .lean();

      const popupMedia = offerPopupSection?.media instanceof Map ? Object.fromEntries(offerPopupSection.media) : offerPopupSection?.media;
      return success(res, {
        announcement,
        offerPopup: offerPopupSection ? {
          _id: offerPopupSection._id, version: offerPopupSection.__v ?? 0, enabled: offerPopupSection.enabled !== false,
          image: popupMedia?.image || null, heading: offerPopupSection.heading || '', description: offerPopupSection.description || '',
          ctaText: offerPopupSection.ctaText || '', ctaLink: offerPopupSection.ctaLink || '', delaySeconds: offerPopupSection.delaySeconds ?? 3,
          startsAt: offerPopupSection.startsAt || null, endsAt: offerPopupSection.endsAt || null,
        } : null,
        banners,
        sections,
        categories,
        rates,
        trending,
      });
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { createRouter };
