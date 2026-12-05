const express = require('express');
const assetService = require('../services/asset.service');
const { fail } = require('../utils/response');

function createRouter(_env) {
  const router = express.Router();

  router.get('/:id{/:variant}', async (req, res, next) => {
    try {
      const variant = req.params.variant || 'original';
      const { stream, asset, contentType, size } = await assetService.getAssetStream(req.params.id, variant);

      if (asset.mimeType.startsWith('video/') && req.headers.range) {
        const total = asset.size;
        const parts = req.headers.range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : Math.min(start + 1024 * 1024, total - 1);

        stream.destroy();
        const { stream: rangeStream } = await assetService.getAssetRangeStream(req.params.id, start, end);

        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': contentType,
        });
        return rangeStream.pipe(res);
      }

      res.set({
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      });
      if (size != null) res.set('Content-Length', String(size));

      stream.on('error', (err) => {
        if (res.headersSent) return res.destroy(err);
        res.removeHeader('Content-Length');
        res.removeHeader('Cache-Control');
        return next(err);
      });
      stream.pipe(res);
    } catch (err) {
      if (err.code === 'NOT_FOUND') return fail(res, 'Asset not found', 404, 'NOT_FOUND');
      next(err);
    }
  });

  return router;
}

module.exports = { createRouter };
