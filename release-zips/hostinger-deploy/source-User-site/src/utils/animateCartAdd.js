export function animateCartAdd(image) {
  if (!image?.currentSrc || typeof image.animate !== 'function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const target = document.querySelector('header [aria-label="Cart"]');
  if (!target?.getClientRects().length) return;

  const start = image.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const size = Math.min(start.width, 160);
  if (!size) return;

  const clone = new Image();
  clone.src = image.currentSrc;
  clone.alt = '';
  clone.className = 'fly';
  Object.assign(clone.style, {
    left: `${start.left + (start.width - size) / 2}px`,
    top: `${start.top + (start.height - size) / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
  });
  document.body.append(clone);
  const x = end.left + end.width / 2 - start.left - start.width / 2;
  const y = end.top + end.height / 2 - start.top - start.height / 2;
  const animation = clone.animate([
    { transform: 'none', opacity: 1 },
    { transform: `translate(${x}px, ${y}px) scale(${24 / size})`, opacity: 0.3, borderRadius: '50%' },
  ], { duration: 800, easing: 'cubic-bezier(.6,-.2,.7,1)' });
  animation.oncancel = () => clone.remove();
  animation.onfinish = () => {
    clone.remove();
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 400);
  };
}
