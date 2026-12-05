import { Link } from 'react-router-dom';
import { assetUrl } from '@/utils/assets';

const PLACEHOLDER_CIRCLE = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" fill="none"><circle cx="40" cy="40" r="40" fill="%23f0ede8"/><path d="M32 52l8-20 8 20M35 48h10" stroke="%23c4b8a8" stroke-width="1.5"/></svg>'
);

const BRIDAL_STORY = {
  slug: 'bridal',
  name: 'Bridal',
  href: '/shop?tag=Bridal',
};

export default function StoriesStrip({ categories }) {
  if (!categories?.length) return null;

  function thumbSrc(cat) {
    if (cat.thumbImage?._id) return assetUrl(cat.thumbImage._id, 's');
    if (cat.thumbImage) return assetUrl(cat.thumbImage, 's');
    return PLACEHOLDER_CIRCLE;
  }

  return (
    <div className="stories">
      {categories.map((cat) => (
        <Link key={cat._id || cat.slug} className="story" to={`/shop?cat=${cat.slug || cat.name?.toLowerCase()}`}>
          <div className="rg">
            <span><img src={thumbSrc(cat)} alt="" /></span>
          </div>
          {cat.name}
        </Link>
      ))}
      <Link className="story" to={BRIDAL_STORY.href}>
        <div className="rg">
          <span><img src={PLACEHOLDER_CIRCLE} alt="" /></span>
        </div>
        {BRIDAL_STORY.name}
      </Link>
    </div>
  );
}
