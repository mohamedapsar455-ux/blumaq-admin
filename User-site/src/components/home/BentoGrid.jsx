import { Link } from 'react-router-dom';
import MediaImage from '@/components/ui/MediaImage';
import { formatPrice } from '@/utils/format';

const TILE_CLASSES = {
  rings: 'bt big',
  earrings: 'bt tall',
};

export default function BentoGrid({ categories, items }) {
  if (!categories?.length) return null;
  const ordered = items?.length
    ? items.map(({ slug }) => categories.find((category) => category.slug === slug)).filter(Boolean)
    : categories;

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
            const cls = TILE_CLASSES[slug] || 'bt';
            return (
              <Link key={cat._id || slug} className={cls} to={`/shop?cat=${slug}`}>
                <MediaImage asset={cat.homeImage} variant="l" alt={cat.name} loading="lazy" data-par="6" />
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
