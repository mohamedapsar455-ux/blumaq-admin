import { useEffect, useState } from 'react';
import api from '@/api/client';
import { FALLBACK_CATEGORIES } from '@/utils/fallbackData';

let cache = null;

function parseDecimal(val) {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (val.$numberDecimal) return parseFloat(val.$numberDecimal);
  return parseFloat(val) || 0;
}

function mapCategory(c) {
  return {
    _id: c._id,
    name: c.name,
    slug: c.slug,
    productCount: c.stats?.productCount ?? c.productCount ?? 0,
    minPricePaise: c.stats?.minPricePaise ?? 0,
    thumbImage: c.thumbImage,
    homeImage: c.homeImage,
    bannerImage: c.bannerImage,
    lifestyleImage: c.lifestyleImage,
    reelVideo: c.reelVideo,
    showOnHome: c.showOnHome,
    featuredProducts: c.featuredProducts,
    homeTileSize: c.homeTileSize,
    displayOrder: c.displayOrder,
  };
}

function mapRates(ratesArr) {
  if (!ratesArr || ratesArr.length === 0) return null;
  const map = {};
  ratesArr.forEach((r) => {
    const key = `${r.metal}${r.karat || ''}`;
    map[key] = parseDecimal(r.ratePerG);
  });
  const eff = ratesArr[0]?.effectiveFrom;
  const dateStr = eff ? new Date(eff).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '';
  return {
    gold24: map.gold24 || 0,
    gold22: map.gold22 || 0,
    gold18: map.gold18 || 0,
    silver: map.silver0 || map.silver || 0,
    date: dateStr,
  };
}

export default function useSiteData() {
  const [data, setData] = useState(cache || { categories: [], rates: null, announcements: [], settings: null });
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    if (cache) return;
    let cancelled = false;

    async function load() {
      try {
        const [catRes, homeRes] = await Promise.all([
          api.get('/categories'),
          api.get('/homepage'),
        ]);

        const rawCats = catRes.data?.data || catRes.data || [];
        const homepage = homeRes.data?.data || homeRes.data || {};

        const categories = (Array.isArray(rawCats) ? rawCats : []).map(mapCategory);

        const rates = mapRates(homepage.rates);

        const ann = homepage.announcement;
        const announcements = ann?.items
          ? ann.items
          : ann?.text
            ? ann.text.split(' · ').map((t) => t.trim()).filter(Boolean)
            : [];

        const result = { categories, rates, announcements, settings: homepage };
        if (!cancelled) {
          cache = result;
          setData(result);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          const fallback = {
            categories: FALLBACK_CATEGORIES.map((c) => ({
              _id: c.slug,
              name: c.name,
              slug: c.slug,
              productCount: c.productCount,
              showOnHome: true,
              homeTileSize: c.homeTileSize,
            })),
            rates: { gold24: 13680, gold22: 12540, gold18: 10265, silver: 172, date: '03 Dec' },
            announcements: [
              '100% <b>IGI certified</b> · Dosham-free natural diamonds',
              'Free <b>try-at-home</b> in Madurai · Free insured shipping across India',
            ],
            settings: null,
          };
          cache = fallback;
          setData(fallback);
          setLoading(false);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { ...data, loading };
}
