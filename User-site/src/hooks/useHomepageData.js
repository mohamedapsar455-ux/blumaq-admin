import { useEffect, useState } from 'react';
import api from '@/api/client';

let cache = null;

export default function useHomepageData() {
  const [data, setData] = useState(cache || { trending: [], gifts: [], banners: [], sections: [] });
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    if (cache) return;
    let cancelled = false;

    async function load() {
      try {
        const [homeRes, giftsRes] = await Promise.all([
          api.get('/homepage'),
          api.get('/products', { params: { price: 'u40', sort: 'price_asc', limit: 12 } }),
        ]);

        const home = homeRes.data?.data || homeRes.data || {};
        const giftDocs = giftsRes.data?.data || [];

        const result = {
          trending: home.trending || [],
          gifts: Array.isArray(giftDocs) ? giftDocs : [],
          banners: home.banners || [],
          sections: home.sections || [],
        };

        if (!cancelled) {
          cache = result;
          setData(result);
          setLoading(false);
        }
      } catch {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { ...data, loading };
}
