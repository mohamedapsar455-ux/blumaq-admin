const express = require('express');
const BusinessSettings = require('../models/BusinessSettings');
const SocialMediaLink = require('../models/SocialMediaLink');
const MetalRate = require('../models/MetalRate');
const { success } = require('../utils/response');

function createRouter(_env) {
  const router = express.Router();

  router.get('/public', async (_req, res, next) => {
    try {
      const [settings, socials, rates] = await Promise.all([
        BusinessSettings.findOne({ key: 'business' })
          .populate('branding.headerLogo', 'filename mimeType variants')
          .populate('branding.footerLogo', 'filename mimeType variants')
          .populate('branding.favicon', 'filename mimeType variants')
          .lean(),
        SocialMediaLink.find({ status: 'active' }).lean(),
        MetalRate.aggregate([
          { $sort: { metal: 1, karat: 1, effectiveFrom: -1 } },
          { $group: { _id: { metal: '$metal', karat: '$karat' }, rate: { $first: '$$ROOT' } } },
          { $replaceRoot: { newRoot: '$rate' } },
          { $sort: { metal: 1, karat: -1 } },
        ]),
      ]);

      return success(res, { settings, socials, rates });
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { createRouter };
