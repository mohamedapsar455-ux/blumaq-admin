import api from './client.js';

export const productListPath = '/admin/product/list/in_house';
export const pageSize = 20;

// The auth provider replaces its permission function when the staff session changes.
const previews = new WeakMap();

export function preloadProducts(session) {
  if (previews.has(session)) return;
  const request = api.get('/products/admin/list', { params: { page: 1, limit: pageSize } });
  previews.set(session, request);
  const discard = () => {
    if (previews.get(session) === request) previews.delete(session);
  };
  request.catch(discard);
  setTimeout(discard, 5000);
}

export function takeProducts(session) {
  const request = previews.get(session);
  previews.delete(session);
  return request;
}
