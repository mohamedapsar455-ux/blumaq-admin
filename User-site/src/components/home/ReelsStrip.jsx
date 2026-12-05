import { useRef, useEffect } from 'react';
import { Icon } from '@/components/icons/Icons';

const REELS = [
  { src: '/assets/v/reel-diamond.mp4', poster: '/assets/v/reel-diamond.jpg', caption: 'The Blumaq sparkle' },
  { src: '/assets/v/reel-jhumka.mp4', poster: '/assets/v/reel-jhumka.jpg', caption: 'Diamond jhumkas, up close' },
  { src: '/assets/v/reel-bridal.mp4', poster: '/assets/v/reel-bridal.jpg', caption: 'Bridal edit 2026' },
  { src: '/assets/v/reel-rings.mp4', poster: '/assets/v/reel-rings.jpg', caption: 'Rings that say forever' },
  { src: '/assets/v/reel-necklace.mp4', poster: '/assets/v/reel-necklace.jpg', caption: 'Necklaces, hand-set' },
  { src: '/assets/v/reel-earrings.mp4', poster: '/assets/v/reel-earrings.jpg', caption: 'Everyday earrings' },
];

function Reel({ reel }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries[0].isIntersecting ? video.play().catch(() => {}) : video.pause();
      },
      { threshold: 0.5 },
    );
    obs.observe(video);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="reel">
      <video
        ref={videoRef}
        src={reel.src}
        poster={reel.poster}
        muted
        loop
        playsInline
        preload="none"
      />
      <div className="rh">
        <img src="/assets/img/icon-192.png" alt="" />
        blumaqdiamonds
      </div>
      <div className="rf">{reel.caption}</div>
    </div>
  );
}

export default function ReelsStrip() {
  return (
    <section className="sec">
      <div className="wrap shr" data-up>
        <div>
          <span className="k">@blumaqdiamonds</span>
          <h2>Watch the <em>sparkle</em></h2>
        </div>
        <a className="lnk" href="#">
          Follow us <Icon name="arr" className="s" />
        </a>
      </div>
      <div className="reels">
        {REELS.map((r) => (
          <Reel key={r.src} reel={r} />
        ))}
      </div>
    </section>
  );
}
