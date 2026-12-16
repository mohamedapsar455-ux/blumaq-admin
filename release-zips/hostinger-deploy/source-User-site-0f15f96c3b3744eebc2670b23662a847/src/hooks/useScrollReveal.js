import { useEffect, useRef } from 'react';

const SELECTOR = '[data-up],[data-zoom],.lgrid .pc';

export default function useScrollReveal({ pathname, search } = {}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = rootRef.current || document.body;
    const observer = reduce ? null : new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    function visit(node, apply) {
      if (!(node instanceof Element)) return;
      if (node.matches(SELECTOR)) apply(node);
      node.querySelectorAll(SELECTOR).forEach(apply);
    }

    function observe(element) {
      if (element.classList.contains('in')) return;
      if (observer) observer.observe(element);
      else element.classList.add('in');
    }

    visit(root, observe);
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.removedNodes) visit(node, (element) => observer?.unobserve(element));
        for (const node of record.addedNodes) visit(node, observe);
      }
    });
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer?.disconnect();
    };
  }, [pathname, search]);

  return rootRef;
}
