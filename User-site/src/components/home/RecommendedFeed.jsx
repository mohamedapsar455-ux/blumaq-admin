import { useState, useEffect, useCallback } from 'react';
import api from '@/api/client';
import ProductCard from '@/components/ui/ProductCard';
import LoadingState from '@/components/ui/LoadingState';

const PAGE_SIZE = 8;

const CHIPS = [
  { key: 'all', label: 'All' },
  { key: 'rings', label: 'Rings', thumb: '/assets/p/BD-R07-1-s.webp' },
  { key: 'earrings', label: 'Earrings', thumb: '/assets/p/BD-E04-1-s.webp' },
  { key: 'jhumkas', label: 'Jhumkas', thumb: '/assets/p/BD-J02-1-s.webp' },
  { key: 'necklaces', label: 'Necklaces', thumb: '/assets/p/BD-N06-1-s.webp' },
  { key: 'pendants', label: 'Pendants', thumb: '/assets/p/BD-P12-1-s.webp' },
  { key: 'bangles', label: 'Bangles', thumb: '/assets/p/BD-BG05-1-s.webp' },
  { key: 'bracelets', label: 'Bracelets', thumb: '/assets/p/BD-BR02-1-s.webp' },
  { key: 'nosepins', label: 'Nose Pins', thumb: '/assets/p/BD-NP04-1-s.webp' },
];

export default function RecommendedFeed() {
  const [cat, setCat] = useState('all');
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async (category, pageNum, append) => {
    setLoading(true);
    try {
      const params = { page: pageNum, limit: PAGE_SIZE, sort: 'newest' };
      if (category !== 'all') params.cat = category;
      const res = await api.get('/products', { params });
      const docs = res.data?.data || [];
      const pag = res.data?.pagination || {};
      setProducts((prev) => append ? [...prev, ...docs] : docs);
      setTotal(pag.total || docs.length);
    } catch {
      if (!append) setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    fetchProducts(cat, 1, false);
  }, [cat, fetchProducts]);

  function handleLoadMore() {
    const next = page + 1;
    setPage(next);
    fetchProducts(cat, next, true);
  }

  function handleChip(key) {
    setCat(key);
  }

  const shown = products.length;
  const hasMore = shown < total;

  return (
    <section className="sec" id="recos">
      <div className="wrap">
        <div className="sh" data-up>
          <span className="k">Recommended</span>
          <h2>Designs you&rsquo;ll <em>love</em></h2>
        </div>
      </div>

      <div className="chipbar">
        <div className="chips" id="fchips">
          {CHIPS.map((c) => (
            <button
              key={c.key}
              className={`chip${c.key === 'all' ? ' t' : ''}${c.key === cat ? ' on' : ''}`}
              onClick={() => handleChip(c.key)}
            >
              {c.thumb && <img src={c.thumb} alt="" />}
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="wrap">
        {loading && products.length === 0 ? (
          <LoadingState count={PAGE_SIZE} />
        ) : (
          <div className="grid" id="feed" style={{ marginTop: 10 }}>
            {products.map((p, i) => (
              <ProductCard key={p._id || p.sku || i} product={p} index={i} />
            ))}
          </div>
        )}

        {(hasMore || loading) && products.length > 0 && (
          <div className="more" id="feedmore" style={{ flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <button className="btn line" onClick={handleLoadMore} disabled={loading}>
              {loading ? 'Loading…' : 'Load more designs'}
            </button>
            <small className="mute">{shown} of {total}</small>
          </div>
        )}
      </div>
    </section>
  );
}
