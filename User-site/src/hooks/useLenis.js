import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';

let instance = null;

export function getLenis() {
  return instance;
}

export default function useLenis() {
  const lenisRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCart = location.pathname.startsWith('/cart');
    if (reduce || isCart) {
      if (instance) { instance.destroy(); instance = null; }
      return;
    }

    if (!instance) {
      instance = new Lenis({ duration: 1.1, smoothWheel: true });
      lenisRef.current = instance;

      let gsapTicker = false;
      if (window.gsap) {
        window.gsap.ticker.add((t) => instance.raf(t * 1000));
        window.gsap.ticker.lagSmoothing(0);
        gsapTicker = true;
      }

      if (!gsapTicker) {
        function raf(time) {
          instance.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    return () => {};
  }, [location.pathname]);

  useEffect(() => {
    if (instance) {
      instance.scrollTo(0, { immediate: true });
    }
  }, [location.pathname]);

  return lenisRef;
}
