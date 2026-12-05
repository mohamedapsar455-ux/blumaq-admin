import { create } from 'zustand';
import { storage } from '@/utils/storage';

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
      return { items, _lastAction: added ? 'added' : 'removed' };
    });
    return get()._lastAction === 'added';
  },

  has(code) {
    return get().items.includes(code);
  },
}));

export default useWishlistStore;
