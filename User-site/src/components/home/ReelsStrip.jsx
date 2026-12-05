import { assetUrl } from '@/utils/assets';
import { useRef, useEffect } from 'react';
import { Icon } from '@/components/icons/Icons';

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
        src={assetUrl(reel.video) || undefined}
        poster={assetUrl(reel.poster) || undefined}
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

export default function ReelsStrip({ videos = [] } = {}) {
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
        {videos.map((r) => (
          <Reel key={r._id} reel={r} />
        ))}
      </div>
    </section>
  );
}
