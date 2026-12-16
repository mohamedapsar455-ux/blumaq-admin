import { useRef, useEffect } from 'react';

const USPS = [
  { icon: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>, count: 100, suffix: '%', label: 'IGI certified diamonds' },
  { icon: <><path d="M6 3h12l4 6-10 12L2 9l4-6z" /><path d="M2 9h20" /></>, count: 120, suffix: '+', label: 'Designs online' },
  { icon: <><path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.6" /><path d="M4 4v4.6h4.6" /></>, count: 15, suffix: ' days', label: 'Easy returns' },
  { icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, count: 2, suffix: ' hrs', label: 'Expert call-back' },
];

export function Counter({ end, suffix }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame;
    const obs = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now();
      function step(t) {
        const k = Math.min(1, (t - t0) / 1600);
        const e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * e).toLocaleString('en-IN') + suffix;
        if (k < 1) frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    });
    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [end, suffix]);

  return <b ref={ref}>0{suffix}</b>;
}

export default function UspCounters() {
  return (
    <section className="sec">
      <div className="wrap">
        <div className="usp">
          {USPS.map((u, i) => (
            <div key={i} data-up style={i > 0 ? { '--d': `${i * 80}ms` } : undefined}>
              <div className="ic">
                <svg className="i" viewBox="0 0 24 24">{u.icon}</svg>
              </div>
              <Counter end={u.count} suffix={u.suffix} />
              <small>{u.label}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
