import { useEffect, useState } from 'react';

export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    function onScroll() { setShow(window.scrollY > 900); }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <button
      className={`totop${show ? ' show' : ''}`}
      aria-label="Back to top"
      onClick={scrollToTop}
    >
      <svg className="i s" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
    </button>
  );
}
