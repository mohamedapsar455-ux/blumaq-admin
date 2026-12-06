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
  const isCart = location.pathname.startsWith('/cart');

  useEffect(() => {
    if (isCart || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const current = new Lenis({ duration: 1.1, smoothWheel: true });
    instance = current;
    lenisRef.current = current;
    let frame;

    function raf(time) {
      current.raf(time);
      frame = requestAnimationFrame(raf);
    }
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      current.destroy();
      if (instance === current) instance = null;
      lenisRef.current = null;
    };
  }, [isCart]);

  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [location.pathname]);

  return lenisRef;
}
