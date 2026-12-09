const { createRouter: productsRouter } = require('./products');
const { createRouter: categoriesRouter } = require('./categories');
const { createRouter: homepageRouter } = require('./homepage');
const { createRouter: settingsRouter } = require('./settings');
const { createRouter: assetsRouter } = require('./assets');
const { createRouter: authRouter } = require('./auth');
const { createRouter: dashboardRouter } = require('./dashboard');

function mountRoutes(app, env) {
  app.use('/api/products', productsRouter(env));
  app.use('/api/categories', categoriesRouter(env));
  app.use('/api/homepage', homepageRouter(env));
  app.use('/api/settings', settingsRouter(env));
  app.use('/api/assets', assetsRouter(env));
  app.use('/api/admin/auth', authRouter(env));
  app.use('/api/admin/dashboard', dashboardRouter(env));
}

module.exports = { mountRoutes };
