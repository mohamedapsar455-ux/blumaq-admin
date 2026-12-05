import { Link } from 'react-router-dom';
import MediaImage from '@/components/ui/MediaImage';

const BRIDAL_STORY = {
  slug: 'bridal',
  name: 'Bridal',
  href: '/shop?tag=Bridal',
};

export default function StoriesStrip({ categories, bridalImage }) {
  if (!categories?.length) return null;

  return (
    <div className="stories">
      {categories.map((cat) => (
        <Link key={cat._id || cat.slug} className="story" to={`/shop?cat=${cat.slug || cat.name?.toLowerCase()}`}>
          <div className="rg">
            <span><MediaImage asset={cat.thumbImage} variant="s" alt="" /></span>
          </div>
          {cat.name}
        </Link>
      ))}
      <Link className="story" to={BRIDAL_STORY.href}>
        <div className="rg">
          <span><MediaImage asset={bridalImage} variant="s" alt="" /></span>
        </div>
        {BRIDAL_STORY.name}
      </Link>
    </div>
  );
}
