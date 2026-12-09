import { assetUrl } from '@/utils/assets';
import { useState, useEffect, useCallback } from 'react';
import api from '@/api/client';
import ProductCard from '@/components/ui/ProductCard';
import LoadingState from '@/components/ui/LoadingState';

export default function RecommendedFeed({ categories = [] } = {}) {
  const pageSize = window.innerWidth >= 900 ? 8 : 6;
  const chips = [{ key: 'all', label: 'All' }, ...categories.map((category) => ({
    key: category.slug, label: category.name, thumb: assetUrl(category.thumbImage, 's'),
  }))];
  const [cat, setCat] = useState('all');
  const [products, setProducts] = useState([]);
  const [pageState, setPageState] = useState({ category: 'all', page: 1 });
  const page = pageState.category === cat ? pageState.page : 1;
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async (category, pageNum, append) => {
    setLoading(true);
    try {
      const params = { page: pageNum, limit: pageSize, sort: category === 'all' ? 'interleaved' : 'featured' };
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
  }, [pageSize]);

  useEffect(() => {
    const timer = window.setTimeout(() => fetchProducts(cat, 1, false), 0);
    return () => window.clearTimeout(timer);
  }, [cat, fetchProducts]);

  function handleLoadMore() {
    const next = page + 1;
    setPageState({ category: cat, page: next });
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
          {chips.map((c) => (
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
          <LoadingState count={pageSize} />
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
