import { useEffect, useRef, useState } from 'react';

export default function AnnouncementBar({ items }) {
  const [idx, setIdx] = useState(0);
  const [exiting, setExiting] = useState(null);
  const current = useRef(0);

  useEffect(() => {
    const count = items?.length || 0;
    if (count <= 1 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let transition;
    const interval = setInterval(() => {
      setExiting(current.current);
      current.current = (current.current + 1) % count;
      setIdx(current.current);
      transition = setTimeout(() => setExiting(null), 700);
    }, 3800);
    return () => { clearInterval(interval); clearTimeout(transition); };
  }, [items?.length]);

  if (!items || items.length === 0) return null;

  return (
    <div className="promo">
      {items.map((item, i) => (
        <div
          key={i}
          className={`pi${i === idx ? ' on' : ''}${i === exiting ? ' out' : ''}`}
          dangerouslySetInnerHTML={{ __html: item }}
        />
      ))}
    </div>
  );
}
