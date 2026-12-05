import { Link } from 'react-router-dom';
import { Icon } from '@/components/icons/Icons';

const POSTERS = [
  { href: '/shop?tag=Bridal', img: '/assets/b/bridal-blue.webp', kick: 'Bridal', title: 'The wedding vault' },
  { href: '/shop?cat=pendants', img: '/assets/b/model-red2.webp', kick: 'Everyday', title: 'Office to evening' },
  { href: '/shop?cat=jhumkas', img: '/assets/b/jhumka-hero.webp', kick: 'Temple', title: 'Diamond jhumkas' },
  { href: '/shop?tag=Signature', img: '/assets/b/model-blue.webp', kick: 'Signature', title: 'Blumaq originals' },
  { href: '/shop?cat=rings', img: '/assets/b/hands-blue.webp', kick: 'Hands', title: 'Rings & bracelets' },
  { href: '/shop?tag=Gift', img: '/assets/b/earrings-black.webp', kick: 'Gifting', title: 'Little luxuries' },
];

export default function PosterStrip() {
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
            <img src={p.img} alt="" loading="lazy" />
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
