import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '@/api/client';
import { assetUrl } from '@/utils/assets';
import useSiteData from '@/hooks/useSiteData';
import ProductCard from '@/components/ui/ProductCard';
import LoadingState from '@/components/ui/LoadingState';
import FilterSidebar, { PRICE_RANGES } from '@/components/shop/FilterSidebar';
import CampaignBanner from '@/components/shop/CampaignBanner';
import useUiStore from '@/stores/uiStore';

const SORT_MAP = {
  pop: 'featured',
  new: 'newest',
  lo: 'price_asc',
  hi: 'price_desc',
};

const PAGE_SIZE = 12;

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, settings } = useSiteData();
  const openModal = useUiStore((s) => s.openModal);
  const closeModal = useUiStore((s) => s.closeModal);

  const filters = {
    cat: searchParams.get('cat') || '',
    price: searchParams.get('price') || '',
    metal: searchParams.get('metal') || '',
    tag: searchParams.get('tag') || '',
    q: searchParams.get('q') || '',
  };
  const sort = searchParams.get('sort') || 'pop';
  const queryKey = JSON.stringify([filters.cat, filters.price, filters.metal, filters.tag, filters.q, sort]);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadedKey, setLoadedKey] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [storeMode, setStoreMode] = useState(false);
  const abortRef = useRef(null);

  const activeCat = categories.find((c) => c.slug === filters.cat);

  const fetchProducts = useCallback(async (p, append) => {
    if (abortRef.current) abortRef.current.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const params = { page: p, limit: PAGE_SIZE };
      if (filters.cat) params.cat = filters.cat;
      if (filters.price) params.price = filters.price;
      if (filters.metal) params.metal = filters.metal;
      if (filters.tag) params.tag = filters.tag;
      if (filters.q) params.q = filters.q;
      params.sort = SORT_MAP[sort] || 'newest';

      const res = await api.get('/products', { params, signal: ctrl.signal });
      const body = res.data;
      const docs = body.data || [];
      const t = body.pagination?.total ?? docs.length;

      if (!ctrl.signal.aborted) {
        setProducts((prev) => append ? [...prev, ...docs] : docs);
        setTotal(t);
        setPage(p);
      }
    } catch (err) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        setProducts((prev) => append ? prev : []);
        setTotal(0);
      }
    } finally {
      if (!ctrl.signal.aborted) {
        setLoadedKey(queryKey);
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [filters.cat, filters.price, filters.metal, filters.tag, filters.q, sort, queryKey]);

  useEffect(() => {
    setPage(1);
    fetchProducts(1, false);
    return () => { if (abortRef.current) abortRef.current.abort(); };
  }, [fetchProducts]);

  function handleLoadMore() {
    if (loadedKey === queryKey && !loading && !loadingMore) fetchProducts(page + 1, true);
  }

  function setFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'sort') next.delete('sort');
    setSearchParams(next, { replace: true });
  }

  function clearAllFilters() {
    setSearchParams({}, { replace: true });
  }

  function handleSort(e) {
    const next = new URLSearchParams(searchParams);
    if (e.target.value && e.target.value !== 'pop') next.set('sort', e.target.value);
    else next.delete('sort');
    setSearchParams(next, { replace: true });
  }

  function removeFilter(key) {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    setSearchParams(next, { replace: true });
  }

  function openMobileFilter() {
    setFilterOpen(true);
  }

  function closeMobileFilter() {
    setFilterOpen(false);
  }

  const activeFilters = [];
  if (filters.cat && activeCat) activeFilters.push({ key: 'cat', label: activeCat.name });
  if (filters.price) {
    const pr = PRICE_RANGES.find((r) => r.key === filters.price);
    if (pr) activeFilters.push({ key: 'price', label: pr.label });
  }
  if (filters.metal) activeFilters.push({ key: 'metal', label: filters.metal });
  if (filters.tag) activeFilters.push({ key: 'tag', label: filters.tag });
  if (filters.q) activeFilters.push({ key: 'q', label: `"${filters.q}"` });

  const pageTitle = filters.q
    ? `Results for "${filters.q}"`
    : activeCat
      ? `${activeCat.name} Jewellery`
      : filters.tag
        ? `${filters.tag} Jewellery`
        : 'Diamond Jewellery';

  const shopMedia = settings?.sections?.find((section) => section.key === 'promo_duo')?.media;
  const banner = activeCat?.bannerImage?.filename?.startsWith('BD-')
    ? activeCat.lifestyleImage || shopMedia?.shopFallback
    : activeCat?.bannerImage || shopMedia?.everyday;
  const bannerImg = assetUrl(banner, 'l');

  const bannerTitle = activeCat
    ? `Diamond <em>${activeCat.name}</em>`
    : 'Every piece, <em>certified</em>';

  const breadcrumbLabel = activeCat ? activeCat.name : 'Shop';

  return (
    <main>
      <div className="wrap">
        <div className="crumb">
          <Link to="/">Home</Link> / <span>{breadcrumbLabel}</span>
        </div>

        <div className="lban" data-up>
          <div className="bg">
            {bannerImg && <img src={bannerImg} alt="" />}
          </div>
          <div className="tx">
            <b dangerouslySetInnerHTML={{ __html: bannerTitle }} />
            <small>IGI certified · Dosham-free · Lifetime exchange</small>
          </div>
        </div>

        <div className="ltitle">
          <h1>{pageTitle}</h1>
          <span>{total} Designs</span>
        </div>

        <div className="ltool">
          <button
            className={`tb fbtn hide-d${activeFilters.length ? ' act' : ''}`}
            onClick={openMobileFilter}
          >
            <svg className="i s" viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
            Filter<i></i>
          </button>
          <button className={`tb hide-m${storeMode ? '' : ' on'}`} data-mode="all" aria-pressed={!storeMode} onClick={() => setStoreMode(false)}>All designs</button>
          <button className={`tb hide-m${storeMode ? ' on' : ''}`} data-mode="store" aria-pressed={storeMode} onClick={() => {
            setStoreMode(true);
            useUiStore.getState().showToast('Showing designs available at our Anna Nagar store');
          }}>Designs in store</button>
          <button className="tb" aria-label="Pincode" onClick={() => openModal('pin')}>
            <svg className="i s" viewBox="0 0 24 24">
              <path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            <span className="hide-m">Pincode</span>
          </button>
          <span className="sp"></span>
          <select value={sort} onChange={handleSort} aria-label="Sort">
            <option value="pop">Featured</option>
            <option value="new">New arrivals</option>
            <option value="lo">Price: low to high</option>
            <option value="hi">Price: high to low</option>
          </select>
        </div>

        <div className="fby">
          {activeFilters.length > 0 && (
            <>
              Filtered by{' '}
              {activeFilters.map((f) => (
                <button key={f.key} className="x" onClick={() => removeFilter(f.key)}>
                  {f.label} <b>×</b>
                </button>
              ))}
              <button className="x" onClick={clearAllFilters}>Clear all</button>
            </>
          )}
        </div>

        <div className="lmain">
          <aside className="side">
            <FilterSidebar
              categories={categories}
              filters={filters}
              onFilterChange={setFilter}
            />
          </aside>

          <div className="lgrid">
            {loading || loadedKey !== queryKey ? (
              <LoadingState count={PAGE_SIZE} type="card" />
            ) : products.length === 0 ? (
              <div className="empty">
                <h3>No designs match</h3>
                <p>Try removing a filter — or tell us what you're looking for.</p>
                <button className="btn gold" onClick={() => openModal('enquiry')}>
                  Enquire for a custom design
                </button>
              </div>
            ) : (
              <>
                <div className="grid">
                  {products.map((p, i) => (
                    <ProductGridItem key={p._id || p.sku || i} product={p} index={i} campaignImage={shopMedia?.custom} />
                  ))}
                </div>
                <div className="more" style={{ flexDirection: 'column', alignItems: 'center', gap: '8px', display: products.length < total ? '' : 'none' }}>
                  <button className="btn line" onClick={handleLoadMore} disabled={loadingMore}>
                    {loadingMore ? 'Loading…' : 'Load more'}
                  </button>
                  <small className="mute">Showing {products.length} of {total}</small>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {filterOpen && (
        <>
          <div className="ov open" onClick={closeMobileFilter} />
          <div className="modal open pan-filter" role="dialog" aria-modal="true" aria-label="Filter by">
            <div className="mh">
              <h3>Filter <b>by</b></h3>
              <button className="mx" onClick={closeMobileFilter} aria-label="Close">
                <svg className="i" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="mb">
              <FilterSidebar
                categories={categories}
                filters={filters}
                onFilterChange={(key, value) => { setFilter(key, value); }}
              />
              <div className="buy" style={{ position: 'sticky', bottom: '-18px', background: '#fff', padding: '12px 0', margin: 0 }}>
                <button className="btn line" onClick={() => { clearAllFilters(); closeMobileFilter(); }}>Clear all</button>
                <button className="btn navy" onClick={closeMobileFilter}>Show {total} results</button>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}

function ProductGridItem({ product, index, campaignImage }) {
  if (index === 5) {
    return (
      <>
        <CampaignBanner image={campaignImage} />
        <ProductCard product={product} index={index} />
      </>
    );
  }
  return <ProductCard product={product} index={index} />;
}
