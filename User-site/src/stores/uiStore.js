import { create } from 'zustand';
import { storage } from '@/utils/storage';

const useUiStore = create((set) => ({
  toast: null,
  modal: null,
  modalData: null,
  recentlyViewed: storage.get('recent', []),

  showToast(msg, action) {
    set({ toast: { msg, action } });
    setTimeout(() => set({ toast: null }), 2800);
  },

  openModal(name, data = null) {
    set({ modal: name, modalData: data });
  },

  closeModal() {
    set({ modal: null, modalData: null });
  },

  addRecentlyViewed(code) {
    set((state) => {
      const items = [code, ...state.recentlyViewed.filter((c) => c !== code)].slice(0, 12);
      storage.set('recent', items);
      return { recentlyViewed: items };
    });
  },
}));

export default useUiStore;
