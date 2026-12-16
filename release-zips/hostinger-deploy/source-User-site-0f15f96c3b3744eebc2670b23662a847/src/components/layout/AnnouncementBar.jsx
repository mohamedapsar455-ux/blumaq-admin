import { useEffect, useRef, useState } from 'react';

export default function AnnouncementBar({ items, ticker }) {
  const [idx, setIdx] = useState(0);
  const [exiting, setExiting] = useState(null);
  const current = useRef(0);
  const managed = ticker !== null && ticker !== undefined;
  const messages = managed ? (ticker.messages || []).filter((item) => item.enabled && item.text?.trim()).sort((a, b) => a.displayOrder - b.displayOrder) : [];
  const activeItems = managed ? messages.map((item) => item.text) : items;
  const intervalMs = managed ? (ticker.intervalMs || 4000) : 3800;

  useEffect(() => {
    const count = activeItems?.length || 0;
    if (count <= 1 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    current.current %= count;
    setIdx(current.current);
    let transition;
    const interval = setInterval(() => {
      setExiting(current.current);
      current.current = (current.current + 1) % count;
      setIdx(current.current);
      transition = setTimeout(() => setExiting(null), 700);
    }, intervalMs);
    return () => { clearInterval(interval); clearTimeout(transition); };
  }, [activeItems?.length, intervalMs]);

  if ((managed && !ticker.enabled) || !activeItems || activeItems.length === 0) return null;

  return (
    <div className="promo">
      {activeItems.map((item, i) => (
        <div
          key={i}
          className={`pi${i === idx ? ' on' : ''}${i === exiting ? ' out' : ''}`}
          {...(managed ? { children: item } : { dangerouslySetInnerHTML: { __html: item } })}
        />
      ))}
    </div>
  );
}
