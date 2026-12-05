function apiOrigin() {
  const port = process.env.PHASE3_FIXTURE_API_PORT;
  return port ? `http://127.0.0.1:${port}` : 'http://localhost:5000';
}

async function routeFixture(context) {
  if (!process.env.PHASE3_FIXTURE_API_PORT) return;
  await context.route('http://localhost:5000/api/**', (route) => {
    const url = new URL(route.request().url());
    return route.continue({ url: apiOrigin() + url.pathname + url.search });
  });
}

module.exports = { apiOrigin, routeFixture };
