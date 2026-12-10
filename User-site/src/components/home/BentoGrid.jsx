import { Link } from 'react-router-dom';
import { assetUrl } from '@/utils/assets';
import { FALLBACK_CATEGORIES } from '@/utils/fallbackData';

const TILE_CLASSES = {
  rings: 'bt big',
  earrings: 'bt tall',
};

function homeImgSrc(cat) {
  const url = assetUrl(cat.homeImage, 'l');
  if (url) return url;
  const fb = FALLBACK_CATEGORIES.find((f) => f.slug === (cat.slug || cat.name?.toLowerCase()));
  return fb?.home || '';
}

export default function BentoGrid({ categories, items }) {
  const cats = categories?.length ? categories : FALLBACK_CATEGORIES;
  const ordered = items?.length
    ? items.map(({ slug }) => cats.find((category) => category.slug === slug)).filter(Boolean)
    : cats;

  return (
    <section className="sec">
      <div className="wrap">
        <div className="sh" data-up>
          <span className="k">Find your sparkle</span>
          <h2>Shop by <em>category</em></h2>
          <p>Eight collections, one promise — certified natural diamonds in 18K gold.</p>
        </div>
        <div className="bento">
          {ordered.map((cat) => {
            const slug = cat.slug || cat.name?.toLowerCase();
            const cls = cat.homeTileSize === 'big' ? 'bt big' : cat.homeTileSize === 'tall' ? 'bt tall' : (TILE_CLASSES[slug] || 'bt');
            return (
              <Link key={cat._id || slug} className={cls} to={`/shop?cat=${slug}`}>
                <img src={homeImgSrc(cat)} alt={cat.name} loading="lazy" data-par="6" />
                <b>{cat.name}</b>
                <small>{cat.productCount || 0} designs →</small>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
