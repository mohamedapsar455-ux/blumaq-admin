import { Link } from 'react-router-dom';
import { assetUrl } from '@/utils/assets';
import { formatPrice } from '@/utils/format';

const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" fill="none"><rect width="600" height="600" fill="%23f0ede8"/><path d="M270 370l30-80 30 80M282 354h36" stroke="%23c4b8a8" stroke-width="3"/></svg>'
);

const TILE_CLASSES = {
  rings: 'bt big',
  earrings: 'bt tall',
};

export default function BentoGrid({ categories }) {
  if (!categories?.length) return null;

  function imgSrc(cat) {
    if (cat.homeImage?._id) return assetUrl(cat.homeImage._id, 'l');
    if (cat.homeImage) return assetUrl(cat.homeImage, 'l');
    if (cat.bannerImage?._id) return assetUrl(cat.bannerImage._id, 'l');
    if (cat.bannerImage) return assetUrl(cat.bannerImage, 'l');
    return PLACEHOLDER;
  }

  return (
    <section className="sec">
      <div className="wrap">
        <div className="sh" data-up>
          <span className="k">Find your sparkle</span>
          <h2>Shop by <em>category</em></h2>
          <p>Eight collections, one promise — certified natural diamonds in 18K gold.</p>
        </div>
        <div className="bento">
          {categories.map((cat) => {
            const slug = cat.slug || cat.name?.toLowerCase();
            const cls = TILE_CLASSES[slug] || 'bt';
            return (
              <Link key={cat._id || slug} className={cls} to={`/shop?cat=${slug}`}>
                <img src={imgSrc(cat)} alt={cat.name} loading="lazy" data-par="6" />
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
