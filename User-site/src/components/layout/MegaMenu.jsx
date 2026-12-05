import { Link } from 'react-router-dom';
import { assetUrl } from '@/utils/assets';
import { Icon } from '@/components/icons/Icons';

const PRICE_RANGES = [
  { key: 'u25', label: 'Under ₹25,000' },
  { key: '25-50', label: '₹25,000 – ₹50,000' },
  { key: '50-1l', label: '₹50,000 – ₹1 Lakh' },
  { key: '1l-2l', label: '₹1 – 2 Lakh' },
  { key: '2l', label: 'Above ₹2 Lakh' },
];

const COLLECTIONS = [
  { key: 'Bestseller', label: 'Bestseller' },
  { key: 'New', label: 'New' },
  { key: 'Bridal', label: 'Bridal' },
  { key: 'Signature', label: 'Signature' },
  { key: 'Gift', label: 'Gift' },
  { key: 'For Him', label: 'For Him' },
];

const METALS = [
  '18K Rose Gold',
  '18K Yellow Gold',
  '22K Gold',
];

function AllJewelleryMega({ categories, featured }) {
  return (
    <div className="mega">
      <div className="wrap mega-in">
        <div className="col">
          <h5>Shop by category</h5>
          <ul>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop?cat=${c.slug}`}>
                  {c.name} <span className="mute">({c.productCount ?? 0})</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="col">
          <h5>Shop by price</h5>
          <ul>
            {PRICE_RANGES.map((r) => (
              <li key={r.key}><Link to={`/shop?price=${r.key}`}>{r.label}</Link></li>
            ))}
          </ul>
        </div>
        <div className="col">
          <h5>Collections</h5>
          <ul>
            {COLLECTIONS.map((c) => (
              <li key={c.key}><Link to={`/shop?tag=${c.key}`}>{c.label}</Link></li>
            ))}
          </ul>
        </div>
        {featured && featured.length > 0 && (
          <div className="feat">
            {featured.slice(0, 2).map((f) => (
              <Link key={f.href} to={f.href}>
                <img src={f.img} alt="" loading="lazy" />
                <span>{f.label}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CategoryMega({ category, featured }) {
  const slug = category.slug;
  const prices = (category.priceRanges || PRICE_RANGES.slice(0, 3)).map((r) =>
    typeof r === 'string' ? PRICE_RANGES.find((p) => p.key === r) || { key: r, label: r } : r
  );
  const tags = category.tags || [];
  const metals = category.metals || [];

  return (
    <div className="mega">
      <div className="wrap mega-in">
        <div className="col">
          <h5>Shop by price</h5>
          <ul>
            {prices.map((r) => (
              <li key={r.key}><Link to={`/shop?cat=${slug}&price=${r.key}`}>{r.label}</Link></li>
            ))}
            <li><Link to={`/shop?cat=${slug}`}><b>View all {category.name} →</b></Link></li>
          </ul>
        </div>
        {tags.length > 0 && (
          <div className="col">
            <h5>Collections</h5>
            <ul>
              {tags.map((t) => (
                <li key={t}><Link to={`/shop?cat=${slug}&tag=${t}`}>{t}</Link></li>
              ))}
            </ul>
          </div>
        )}
        {metals.length > 0 && (
          <div className="col">
            <h5>Metal</h5>
            <ul>
              {metals.map((m) => (
                <li key={m}><Link to={`/shop?cat=${slug}&metal=${m}`}>{m}</Link></li>
              ))}
            </ul>
          </div>
        )}
        {featured && featured.length > 0 && (
          <div className="feat">
            {featured.slice(0, 2).map((f) => (
              <Link key={f.href} to={f.href}>
                <img src={f.img} alt="" loading="lazy" />
                <span>{f.label}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function featuredImg(cat) {
  const a = cat.bannerImage || cat.homeImage || cat.lifestyleImage;
  if (!a) return '';
  return assetUrl(a._id || a, 'm');
}

const PLACEHOLDER_SRC = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" fill="none"><rect width="260" height="260" rx="8" fill="%23f0ede8"/><path d="M110 155l20-50 20 50M118 143h24" stroke="%23c4b8a8" stroke-width="2"/></svg>'
);

export default function MegaMenu({ categories = [], rates }) {
  const allFeatured = categories
    .filter((c) => featuredImg(c))
    .slice(0, 2)
    .map((c) => ({
      href: `/shop?cat=${c.slug}`,
      img: featuredImg(c),
      label: c.name,
    }));
  if (allFeatured.length === 0 && categories.length >= 2) {
    allFeatured.push(
      { href: `/shop?cat=${categories[0].slug}`, img: PLACEHOLDER_SRC, label: categories[0].name },
      { href: `/shop?cat=${categories[1].slug}`, img: PLACEHOLDER_SRC, label: categories[1].name },
    );
  }

  const rateText = rates
    ? `Gold 22K ₹${Math.round(rates.gold22).toLocaleString('en-IN')}/g · ${rates.date || ''}`
    : '';

  return (
    <nav className="navbar">
      <div className="wrap navbar-in">
        {/* All Jewellery mega */}
        <div className="mi">
          <Link className="nl" to="/shop">All Jewellery</Link>
          <AllJewelleryMega categories={categories} featured={allFeatured} />
        </div>

        {/* Per-category megas */}
        {categories.map((cat) => (
          <div className="mi" key={cat.slug}>
            <Link className="nl" to={`/shop?cat=${cat.slug}`}>{cat.name}</Link>
            <CategoryMega category={cat} featured={cat.featured} />
          </div>
        ))}

        {/* Standalone links */}
        <Link className="nl" to="/shop?tag=Bridal">Bridal</Link>
        <Link className="nl" to="/shop?price=u25">Gifts</Link>

        {/* Gold rate */}
        {rateText && (
          <span className="rate"><i></i>{rateText}</span>
        )}
      </div>
    </nav>
  );
}
