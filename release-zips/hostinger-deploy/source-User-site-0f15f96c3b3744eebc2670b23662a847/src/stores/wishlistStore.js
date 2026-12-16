import { create } from 'zustand';
import { storage } from '@/utils/storage';
import api from '@/api/client';

let syncTimer;
async function persist(items) {
  try {
    const products = await Promise.all(items.map(async (code) => {
      const response = await api.get(`/products/${encodeURIComponent(code)}`);
      return response.data?.data?._id;
    }));
    await api.put('/customer/wishlist', { products: products.filter(Boolean) });
  } catch { /* Guest visitors keep using local storage; authenticated sync retries on the next change. */ }
}
function queuePersist(items) {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { persist(items); }, 250);
}

const useWishlistStore = create((set, get) => ({
  items: storage.get('wish', []),

  toggle(code) {
    set((state) => {
      const idx = state.items.indexOf(code);
      let items;
      let added;
      if (idx > -1) {
        items = state.items.filter((c) => c !== code);
        added = false;
      } else {
        items = [code, ...state.items];
        added = true;
      }
      storage.set('wish', items);
      queuePersist(items);
      return { items, _lastAction: added ? 'added' : 'removed' };
    });
    return get()._lastAction === 'added';
  },

  has(code) {
    return get().items.includes(code);
  },

  async syncRemote() {
    try {
      const response = await api.get('/customer/wishlist');
      const remote = (response.data?.data || []).map((row) => row.product?.sku || row.product?.slug).filter(Boolean);
      const merged = [...new Set([...get().items, ...remote])];
      storage.set('wish', merged);
      set({ items: merged });
      queuePersist(merged);
      return true;
    } catch { return false; }
  },
}));

export default useWishlistStore;
