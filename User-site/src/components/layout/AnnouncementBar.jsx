import { useEffect, useRef, useState } from 'react';

export default function AnnouncementBar({ items }) {
  const [idx, setIdx] = useState(0);
  const [exiting, setExiting] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    if (!items || items.length <= 1) return;
    timer.current = setInterval(() => {
      setExiting(idx);
      setIdx((prev) => (prev + 1) % items.length);
      setTimeout(() => setExiting(null), 700);
    }, 3800);
    return () => clearInterval(timer.current);
  }, [idx, items]);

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
