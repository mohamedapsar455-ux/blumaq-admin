import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/components/icons/Icons';
import { formatPrice } from '@/utils/format';
import { animateCartAdd } from '@/utils/animateCartAdd';
import { assetUrl } from '@/utils/assets';
import useCartStore from '@/stores/cartStore';
import useWishlistStore from '@/stores/wishlistStore';
import useUiStore from '@/stores/uiStore';

export default function ProductCard({ product, index = 0 }) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const hasWish = useWishlistStore((s) => s.has(product.sku || product.code));
  const showToast = useUiStore((s) => s.showToast);
  const openModal = useUiStore((s) => s.openModal);
  const [wishAnimating, setWishAnimating] = useState(false);

  const p = product;
  const slug = p.slug || p.sku || p.code;
  const pricePaise = p.pricePaise ?? p.price ?? 0;
  const mrpPaise = p.compareAtPaise;
  const thumbUrl = p.thumbnail?.url
    ? `${p.thumbnail.url}${p.thumbnail.url.includes('?') ? '&' : '/'}s`
    : assetUrl(p.thumbnail?.asset || p.thumbnail, 's');

  const altImg = p.images?.[1]?.url
    ? `${p.images[1].url}/s`
    : (p.images?.[1]?.asset ? assetUrl(p.images[1].asset, 's') : '');

  const tag = p.tags?.[0] || p.tag || '';
  const isNew = tag === 'New';

  function handleWish(e) {
    e.preventDefault();
    const added = toggleWish(p.sku || p.code);
    setWishAnimating(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    showToast(added ? 'Added to wishlist' : 'Removed from wishlist');
  }

  function handleAdd(e) {
    e.preventDefault();
    addItem(p.sku || p.code);
    animateCartAdd(e.currentTarget.closest('.pc')?.querySelector('img.a'));
    showToast('Added to cart');
  }

  function handleEnquiry(e) {
    e.preventDefault();
    window.open(`https://wa.me/918807360600?text=${encodeURIComponent(`Hi, I'd like to enquire about ${p.name} (${p.sku || p.code})`)}`, '_blank');
  }

  function handleVideoCall(e) {
    e.preventDefault();
    openModal('vcall', { code: p.sku || p.code, name: p.name });
  }

  return (
    <article className="pc" style={{ '--d': `${(index % 4) * 80}ms` }}>
      <Link className="im" to={`/product/${slug}`}>
        <img className="a" loading="lazy" src={thumbUrl || undefined} alt={p.name} />
        {altImg && <img className="b" loading="lazy" src={altImg} alt="" />}
        {tag && <span className={`tag${isNew ? ' new' : ''}`}>{tag}</span>}
      </Link>
      <button className={`wl${hasWish ? ' on' : ''}${wishAnimating ? ' pop' : ''}`}
        onClick={handleWish} onAnimationEnd={() => setWishAnimating(false)} aria-label="Wishlist">
        <Icon name="heart" />
      </button>
      <button className="pv" onClick={() => openModal('quickview', { code: slug })} aria-label="Quick view">
        <Icon name="eye" />
      </button>
      <button className="vc" onClick={handleVideoCall}>
        <Icon name="video" />Video call
      </button>
      <div className="bd">
        <h3><Link to={`/product/${slug}`}>{p.name}</Link></h3>
        <div className="pr">
          <b>{formatPrice(pricePaise)}</b>
          {mrpPaise > pricePaise && <s>{formatPrice(mrpPaise)}</s>}
        </div>
        <div className="ac">
          <button className="ad" onClick={handleAdd}>Add to cart</button>
          <button className="en" onClick={handleEnquiry} aria-label="Enquire">
            <Icon name="wa" />
          </button>
        </div>
      </div>
    </article>
  );
}
