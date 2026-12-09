import { create } from 'zustand';
import { storage } from '@/utils/storage';

const useCartStore = create((set, get) => ({
  items: storage.get('cart', []),

  replaceItems(items) {
    const safe = Array.isArray(items) ? items : [];
    storage.set('cart', safe);
    set({ items: safe });
  },

  addItem(code, options = {}) {
    const { pur = '18 KT', size = '', col = 'Yellow' } = options;
    const key = `${code}|${pur}|${size}|${col}`;
    set((state) => {
      const items = [...state.items];
      const existing = items.find((i) => i.k === key);
      if (existing) {
        existing.q++;
      } else {
        items.push({ k: key, c: code, pur, size, col, q: 1 });
      }
      storage.set('cart', items);
      return { items };
    });
  },

  updateQty(key, qty) {
    set((state) => {
      const items = qty <= 0
        ? state.items.filter((i) => i.k !== key)
        : state.items.map((i) => (i.k === key ? { ...i, q: qty } : i));
      storage.set('cart', items);
      return { items };
    });
  },

  removeItem(key) {
    set((state) => {
      const items = state.items.filter((i) => i.k !== key);
      storage.set('cart', items);
      return { items };
    });
  },

  clearCart() {
    storage.set('cart', []);
    set({ items: [] });
  },

  get totalQty() {
    return get().items.reduce((a, i) => a + i.q, 0);
  },
}));

export default useCartStore;
