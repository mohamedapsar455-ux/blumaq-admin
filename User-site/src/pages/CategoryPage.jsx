import { Link } from 'react-router-dom';
import useSiteData from '@/hooks/useSiteData';
import { formatPrice } from '@/utils/format';
import { assetUrl } from '@/utils/assets';
import { PriceLinks } from '@/components/home/PriceGrid';

const PRICE_STEPS = [
  { key: 'u25', label: 'Under 25K' },
  { key: '25-50', label: '25K–50K' },
  { key: '50-1l', label: '50K–1L' },
  { key: '1l-2l', label: '1L–2L' },
];

const POSTER_PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" fill="none"><rect width="400" height="500" fill="%23f0ede8"/><path d="M180 290l20-50 20 50M188 278h24" stroke="%23c4b8a8" stroke-width="2"/></svg>'
);

const COLLECTIONS = [
  { tag: 'Bridal', title: 'Bridal' },
  { tag: 'Bestseller', title: 'Bestsellers' },
  { tag: 'New', title: 'New arrivals' },
  { tag: 'Signature', title: 'Signature' },
  { tag: 'For Him', title: 'For Him' },
  { tag: 'Gift', title: 'Gifts' },
];

const THUMB_PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" fill="none"><rect width="260" height="260" rx="8" fill="%23f0ede8"/><path d="M110 155l20-50 20 50M118 143h24" stroke="%23c4b8a8" stroke-width="2"/></svg>'
);

export default function CategoryPage() {
  const { categories, loading } = useSiteData();
  const totalDesigns = categories.reduce((s, c) => s + (c.productCount || 0), 0);

  return (
    <main>
      <div className="wrap">
        <div className="crumb"><Link to="/">Home</Link> / Categories</div>

        <div className="sh" style={{ textAlign: 'left', margin: '4px 0 18px' }} data-up>
          <span className="k">All categories</span>
          <h2>Explore <em>Blumaq</em></h2>
          <p style={{ marginLeft: 0 }}>
            {loading ? '…' : `${totalDesigns} certified designs across ${categories.length} categories.`}
          </p>
        </div>

        <div className="catlist">
          {categories.map((cat, i) => {
            const thumbSrc = cat.thumbImage?._id
              ? assetUrl(cat.thumbImage._id, 'm')
              : THUMB_PLACEHOLDER;

            return (
              <Link
                key={cat._id || cat.slug}
                className="catrow"
                to={`/shop?cat=${cat.slug}`}
                data-up
                style={{ '--d': `${(i % 2) * 90}ms` }}
              >
                <div className="im">
                  <img loading="lazy" src={thumbSrc} alt={cat.name} />
                </div>
                <div className="tx">
                  <h3>{cat.name}</h3>
                  <small>
                    {cat.productCount} designs
                    {cat.minPricePaise ? ` · from ${formatPrice(cat.minPricePaise)}` : ''}
                  </small>
                  <div className="pl">
                    {PRICE_STEPS.map((s) => (
                      <Link
                        key={s.key}
                        to={`/shop?cat=${cat.slug}&price=${s.key}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {s.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Collections section */}
      <section className="sec">
        <div className="wrap shr" data-up>
          <div>
            <span className="k">Curated</span>
            <h2>Shop by <em>collection</em></h2>
          </div>
        </div>
        <div className="posters">
          {COLLECTIONS.map((col) => (
            <Link key={col.tag} className="poster" to={`/shop?tag=${col.tag}`}>
              <img src={POSTER_PLACEHOLDER} alt="" loading="lazy" />
              <div className="tx">
                <span className="k">Collection</span>
                <h3>{col.title}</h3>
                <span className="lnk">
                  Explore{' '}
                  <svg className="i s" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Price section */}
      <section className="sec">
        <div className="wrap">
          <div className="shr" data-up>
            <div>
              <span className="k">Budget</span>
              <h2>Shop by <em>price</em></h2>
            </div>
          </div>
          <PriceLinks />
        </div>
      </section>
    </main>
  );
}
