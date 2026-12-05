import { useEffect, useRef } from 'react';

const SELECTOR = '[data-up],[data-zoom],.lgrid .pc';

export default function useScrollReveal(deps = []) {
  const rootRef = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = rootRef.current || document;

    if (reduce) {
      root.querySelectorAll(SELECTOR).forEach((el) => el.classList.add('in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    const els = root.querySelectorAll(SELECTOR);
    els.forEach((el) => {
      if (!el.classList.contains('in')) io.observe(el);
    });

    return () => io.disconnect();
  }, deps);

  return rootRef;
}
