import { assetUrl } from '@/utils/assets';
import { FALLBACK_POSTERS } from '@/utils/fallbackData';
import { Link } from 'react-router-dom';
import { Icon } from '@/components/icons/Icons';

const POSTERS = [
  { href: '/shop?tag=Bridal', slot: 'bridal', kick: 'Bridal', title: 'The wedding vault' },
  { href: '/shop?cat=pendants', slot: 'everyday', kick: 'Everyday', title: 'Office to evening' },
  { href: '/shop?cat=jhumkas', slot: 'temple', kick: 'Temple', title: 'Diamond jhumkas' },
  { href: '/shop?tag=Signature', slot: 'signature', kick: 'Signature', title: 'Blumaq originals' },
  { href: '/shop?cat=rings', slot: 'hands', kick: 'Hands', title: 'Rings & bracelets' },
  { href: '/shop?tag=Gift', slot: 'gift', kick: 'Gifting', title: 'Little luxuries' },
];

export default function PosterStrip({ media } = {}) {
  return (
    <section className="sec">
      <div className="wrap shr" data-up>
        <div>
          <span className="k">Handpicked for you</span>
          <h2>Our <em>collections</em></h2>
        </div>
      </div>
      <div className="posters">
        {POSTERS.map((p) => (
          <Link key={p.kick} className="poster" to={p.href}>
            <img src={assetUrl(media?.[p.slot], 'l') || FALLBACK_POSTERS[p.slot] || ''} alt="" loading="lazy" />
            <div className="tx">
              <span className="k">{p.kick}</span>
              <h3>{p.title}</h3>
              <span className="lnk">Explore <Icon name="arr" className="s" /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
