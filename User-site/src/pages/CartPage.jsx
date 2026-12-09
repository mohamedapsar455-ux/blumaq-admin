import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '@/api/client';
import useCartStore from '@/stores/cartStore';
import useWishlistStore from '@/stores/wishlistStore';
import useUiStore from '@/stores/uiStore';
import { Icon } from '@/components/icons/Icons';
import { formatPrice } from '@/utils/format';
import { assetUrl } from '@/utils/assets';
import { storage } from '@/utils/storage';
import CheckoutHeader from '@/components/layout/CheckoutHeader';

const WA = 'https://wa.me/918807360600?text=';

export default function CartPage() {
  const [step, setStep] = useState(() => {
    const h = window.location.hash.slice(1);
    return ['cart', 'delivery', 'payment'].includes(h) ? h : 'cart';
  });
  const cartItems = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const replaceItems = useCartStore((s) => s.replaceItems);
  const addWish = useWishlistStore((s) => s.toggle);
  const showToast = useUiStore((s) => s.showToast);
  const openModal = useUiStore((s) => s.openModal);
  const modal = useUiStore((s) => s.modal);

  const [products, setProducts] = useState({});
  const cartHydrated = useRef(false);
  const syncingCart = useRef(false);
  const [voucher, setVoucher] = useState(() => storage.get('voucher', ''));
  const [gift, setGift] = useState(() => storage.get('gift', null));
  const [addr, setAddr] = useState(() => storage.get('addr', {}));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (modal === null) {
      const timer = setTimeout(() => {
        setVoucher(storage.get('voucher', ''));
        setGift(storage.get('gift', null));
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [modal]);

  useEffect(() => {
    function onHash() {
      const h = window.location.hash.slice(1);
      if (['cart', 'delivery', 'payment'].includes(h)) setStep(h);
    }
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api.get('/customer/cart').then((res) => {
      if (cancelled) return;
      const remote = (res.data?.data?.items || []).filter((row) => row.product?.sku || row.product?.slug).map((row) => {
        const code = row.product.sku || row.product.slug;
        const pur = row.purity || '18 KT'; const size = row.size || ''; const col = row.colour || 'Yellow';
        return { k: `${code}|${pur}|${size}|${col}`, c: code, pur, size, col, q: row.qty || 1 };
      });
      const local = useCartStore.getState().items;
      const combined = new Map(local.map((item) => [item.k, item]));
      remote.forEach((item) => { if (!combined.has(item.k)) combined.set(item.k, item); });
      if (remote.length) replaceItems([...combined.values()]);
      cartHydrated.current = true;
    }).catch(() => { cartHydrated.current = true; });
    return () => { cancelled = true; };
  }, [replaceItems]);

  useEffect(() => {
    const codes = [...new Set(cartItems.map((i) => i.c))];
    if (codes.length === 0) return;
    codes.forEach((code) => {
      if (products[code]) return;
      api.get(`/products/${code}`)
        .then((res) => {
          const p = res.data?.data;
          if (p) setProducts((prev) => ({ ...prev, [code]: p }));
        })
        .catch(() => {});
    });
  }, [cartItems, products]);

  useEffect(() => {
    if (!cartHydrated.current || syncingCart.current) return;
    const allProductsLoaded = cartItems.every((item) => products[item.c]?._id);
    if (!allProductsLoaded) return;
    syncingCart.current = true;
    api.put('/customer/cart', { items: cartItems.map((item) => ({
      product: products[item.c]._id,
      purity: item.pur,
      colour: item.col,
      size: item.size,
      qty: item.q,
    })) }).catch(() => {}).finally(() => { syncingCart.current = false; });
  }, [cartItems, products]);

  const items = cartItems.map((i) => ({ i, p: products[i.c] })).filter((x) => x.p);

  const unitPrice = (x) => x.p.pricePaise || 0;
  const mrpPrice = (x) => x.p.compareAtPaise || unitPrice(x);

  const sub = items.reduce((a, x) => a + unitPrice(x) * x.i.q, 0);
  const mr = items.reduce((a, x) => a + mrpPrice(x) * x.i.q, 0);

  let disc = 0;
  if (voucher === 'BLUMAQ5') disc = sub * 0.05;
  if (voucher === 'FIRST2K' && sub >= 4000000) disc = 200000;
  if (voucher === 'GIFT1K' && sub >= 2000000) disc = 100000;
  const total = sub - disc;

  const stepIdx = ['cart', 'delivery', 'payment'].indexOf(step);

  function handleRemove(key) {
    removeItem(key);
    showToast('Removed from cart');
  }

  function handleMoveToWish(item) {
    addWish(item.c);
    removeItem(item.k);
    showToast('Moved to wishlist');
  }

  function goStep(s) {
    window.location.hash = s;
  }

  function validateAddr(values) {
    const errs = {};
    if (!values.name?.trim()) errs.name = 'Name is required';
    if (!/^\d{10}$/.test(values.mobile?.trim() || '')) errs.mobile = 'Enter a 10-digit mobile';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email?.trim() || '')) errs.email = 'Enter a valid email';
    if (!values.addr?.trim()) errs.addr = 'Address is required';
    if (!/^\d{6}$/.test(values.pin?.trim() || '')) errs.pin = 'Enter a 6-digit pincode';
    if (!values.city?.trim()) errs.city = 'City is required';
    return errs;
  }

  function handleDeliverySubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const values = Object.fromEntries(fd);
    values.store = fd.has('store');
    const errs = validateAddr(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    storage.set('addr', values);
    setAddr(values);
    goStep('payment');
  }

  function handlePlaceOrder() {
    showToast('Online orders and payments are currently unavailable.');
  }

  function removeVoucher() {
    setVoucher('');
    storage.set('voucher', '');
  }

  if (items.length === 0 && cartItems.length === 0) {
    return (
      <main>
        <CheckoutHeader step={0} />
        <div className="wrap">
          <div className="ck" style={{ display: 'block' }}>
            <div className="done">
              <div className="tick"><Icon name="bag" /></div>
              <h2 className="serif" style={{ fontSize: 28, color: 'var(--navy)' }}>Your cart is empty</h2>
              <p className="mute">Discover certified diamond jewellery crafted in Madurai.</p>
              <Link className="btn gold" to="/shop">Shop now</Link>
            </div>
          </div>
        </div>
        <TrustBar />
      </main>
    );
  }

  const nextLabel = step === 'cart' ? 'Place order' : step === 'delivery' ? 'Continue to payment' : 'Confirm order';

  return (
    <main>
      <CheckoutHeader step={stepIdx} />
      <div className="wrap">
        <div className="ck">
          <div>
            {step === 'cart' && (
              <CartStep
                items={items}
                unitPrice={unitPrice}
                updateQty={updateQty}
                handleRemove={handleRemove}
                handleMoveToWish={handleMoveToWish}
              />
            )}
            {step === 'delivery' && (
              <DeliveryStep
                addr={addr}
                errors={errors}
                onSubmit={handleDeliverySubmit}
              />
            )}
            {step === 'payment' && (
              <PaymentStep addr={addr} goStep={goStep} />
            )}
          </div>

          <div className="sumcol">
            <div className="sum">
              <h4>Order summary</h4>
              <div className="r"><span>Subtotal</span><span>{formatPrice(mr)}</span></div>
              <div className="r d"><span>You save</span><span>− {formatPrice(mr - sub)}</span></div>
              {disc > 0 && (
                <div className="r d">
                  <span>Voucher {voucher} <button style={{ color: 'var(--err)', fontSize: '11px' }} onClick={removeVoucher}>remove</button></span>
                  <span>− {formatPrice(disc)}</span>
                </div>
              )}
              <div className="r"><span>Shipping (insured)</span><span style={{ color: 'var(--ok)' }}>FREE</span></div>
              <div className="r t"><span>Total (incl. GST)</span><span>{formatPrice(total)}</span></div>
              <button className="vc" onClick={() => openModal('voucher')}>
                <Icon name="tag" className="s" /> {voucher ? 'Change voucher' : 'Apply voucher'}
              </button>
              <div className="gm">
                <span><Icon name="gift" className="s" /> {gift ? `Gift message for ${gift.to}` : 'Buying for a loved one?'}</span>
                <button onClick={() => openModal('gift')}>{gift ? 'Edit' : 'Add gift message'}</button>
              </div>
              <div className="hide-m" style={{ marginTop: 14 }}>
                {step === 'cart' && (
                  <button className="btn gold bl" onClick={() => goStep('delivery')}>
                    {nextLabel} <Icon name="arr" className="s" />
                  </button>
                )}
                {step === 'delivery' && (
                  <button className="btn gold bl" type="submit" form="adf">
                    {nextLabel} <Icon name="arr" className="s" />
                  </button>
                )}
                {step === 'payment' && (
                  <button className="btn gold bl" onClick={handlePlaceOrder}>
                    {nextLabel} <Icon name="arr" className="s" />
                  </button>
                )}
              </div>
              <p className="help">
                Need help? Call <a href="tel:+918807360600">+91 88073 60600</a> or{' '}
                <a target="_blank" rel="noopener" href={WA + 'Hi%20Blumaq%2C%20I%20need%20help%20with%20my%20order'}>WhatsApp us</a>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="ckbar hide-d" style={{ display: 'flex' }}>
        <div className="pp"><small>Total</small><b>{formatPrice(total)}</b></div>
        {step === 'cart' && (
          <button className="btn gold" onClick={() => goStep('delivery')}>
            {nextLabel} <Icon name="arr" className="s" />
          </button>
        )}
        {step === 'delivery' && (
          <button className="btn gold" type="submit" form="adf">
            {nextLabel} <Icon name="arr" className="s" />
          </button>
        )}
        {step === 'payment' && (
          <button className="btn gold" onClick={handlePlaceOrder}>
            {nextLabel} <Icon name="arr" className="s" />
          </button>
        )}
      </div>

      <TrustBar />
    </main>
  );
}

function CartStep({ items, unitPrice, updateQty, handleRemove, handleMoveToWish }) {
  return (
    <>
      <h2 className="serif" style={{ fontSize: 22, color: 'var(--navy)', marginBottom: 12 }}>
        My cart <span className="mute" style={{ font: '400 13px var(--sans)' }}>({items.length} item{items.length > 1 ? 's' : ''})</span>
      </h2>
      {items.map((x) => (
        <CartItem key={x.i.k} x={x} unitPrice={unitPrice} updateQty={updateQty} handleRemove={handleRemove} handleMoveToWish={handleMoveToWish} />
      ))}
      <div className="ticks">
        <span><Icon name="check" /> Free try-at-home in Madurai</span>
        <span><Icon name="check" /> Lifetime exchange</span>
        <span><Icon name="check" /> IGI certificate included</span>
      </div>
    </>
  );
}

function CartItem({ x, unitPrice, updateQty, handleRemove, handleMoveToWish }) {
  const [removing, setRemoving] = useState(false);
  const removal = useRef(null);
  useEffect(() => () => clearTimeout(removal.current), []);

  function dismiss(action) {
    if (removal.current !== null) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      action();
      return;
    }
    setRemoving(true);
    removal.current = setTimeout(action, 350);
  }

  const slug = x.p.slug || x.p.sku || x.p.code;
  const imgSrc = x.p.thumbnail?.asset?._id
    ? assetUrl(x.p.thumbnail.asset._id, 's')
    : x.p.images?.[0]?.asset?._id
      ? assetUrl(x.p.images[0].asset._id, 's')
      : '';

  return (
    <div className={removing ? 'ci rm' : 'ci'}>
      <Link className="im" to={`/product/${slug}`}>
        <img src={imgSrc} alt="" />
      </Link>
      <div>
        <h3>{x.p.name}</h3>
        <div className="code">
          {x.p.sku || x.i.c} · {x.i.pur} · {x.i.col} Gold{x.i.size ? ` · Size ${x.i.size}` : ''}
        </div>
        <div className="rw">
          <label>
            Qty{' '}
            <select value={x.i.q} onChange={(e) => updateQty(x.i.k, +e.target.value)}>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <b>{formatPrice(unitPrice(x) * x.i.q)}</b>
        </div>
        <div className="lk">
          <button disabled={removing} onClick={() => dismiss(() => handleRemove(x.i.k))}><Icon name="trash" className="s" /> Remove</button>
          <button disabled={removing} onClick={() => dismiss(() => handleMoveToWish(x.i))}><Icon name="heart" className="s" /> Move to wishlist</button>
        </div>
      </div>
    </div>
  );
}

function DeliveryStep({ addr, errors, onSubmit }) {
  const savedPin = storage.get('pin', '');

  return (
    <>
      <h2 className="serif" style={{ fontSize: 22, color: 'var(--navy)', marginBottom: 4 }}>Delivery details</h2>
      <p className="mute" style={{ margin: '0 0 16px', fontSize: '13px' }}>
        We deliver insured across India. Madurai customers can also pick up from our Anna Nagar store.
      </p>
      <form id="adf" className="sum" noValidate onSubmit={onSubmit}>
        <Field name="name" label="Full name *" type="text" placeholder="Your name" defaultValue={addr.name} error={errors.name} />
        <div className="g2">
          <Field name="mobile" label="Mobile *" type="tel" placeholder="10-digit mobile" prefix="+91" defaultValue={addr.mobile} error={errors.mobile} inputMode="numeric" />
          <Field name="email" label="Email *" type="email" placeholder="you@email.com" defaultValue={addr.email} error={errors.email} />
        </div>
        <Field name="addr" label="Address *" type="text" placeholder="House no, street, area" defaultValue={addr.addr} error={errors.addr} />
        <div className="g2">
          <Field name="pin" label="Pincode *" type="tel" placeholder="6 digits" defaultValue={addr.pin || savedPin} error={errors.pin} inputMode="numeric" />
          <Field name="city" label="City *" type="text" placeholder="City" defaultValue={addr.city} error={errors.city} />
        </div>
        <label className="chk">
          <input type="checkbox" name="store" defaultChecked={addr.store} />
          {' '}I&apos;ll pick up from the Blumaq store, Anna Nagar, Madurai
        </label>
      </form>
    </>
  );
}

function Field({ name, label, type, placeholder, defaultValue, error, prefix, inputMode }) {
  return (
    <div className={`fld${error ? ' err' : ''}`} data-f={name}>
      <label htmlFor={`f-${name}`}>{label}</label>
      <div className="in">
        {prefix && <span className="pre">{prefix}</span>}
        <input
          id={`f-${name}`}
          name={name}
          type={type}
          placeholder={placeholder}
          defaultValue={defaultValue || ''}
          inputMode={inputMode}
        />
      </div>
      {error && <div className="er">{error}</div>}
    </div>
  );
}

function PaymentStep({ addr, goStep }) {
  if (!addr?.name) {
    goStep('delivery');
    return null;
  }

  return (
    <>
      <h2 className="serif" style={{ fontSize: 22, color: 'var(--navy)', marginBottom: 12 }}>Payment</h2>
      <div className="sum" style={{ marginBottom: 14, fontSize: '13px' }}>
        <h4>
          Delivering to{' '}
          <button style={{ float: 'right', color: '#2f6fb7', letterSpacing: 0, textTransform: 'none' }} onClick={() => goStep('delivery')}>Change</button>
        </h4>
        <b>{addr.name}</b> · +91 {addr.mobile}<br />
        <span className="mute">
          {addr.store
            ? 'Store pickup — 323, AK Towers, 80 Feet Road, Anna Nagar, Madurai'
            : `${addr.addr}, ${addr.city} – ${addr.pin}`}
        </span>
      </div>
      <div className="payopt">
        <label>
          <input type="radio" name="pay" value="Payment link (UPI / Card / Netbanking)" defaultChecked />
          <span><b>Secure payment link</b><small>UPI, cards &amp; netbanking — sent to your WhatsApp after rate confirmation</small></span>
        </label>
        <label>
          <input type="radio" name="pay" value="Pay at store" />
          <span><b>Pay at store</b><small>Visit Anna Nagar, Madurai — try on before you pay</small></span>
        </label>
        <label>
          <input type="radio" name="pay" value="Bank transfer" />
          <span><b>Bank transfer / RTGS</b><small>For high-value orders — details shared by our team</small></span>
        </label>
        <label>
          <input type="radio" name="pay" value="Easy instalments" />
          <span><b>Blumaq Gold Plan · easy instalments</b><small>Pay monthly, get the design you love</small></span>
        </label>
      </div>
      <p className="mute" style={{ fontSize: '11.5px', marginTop: 12 }}>
        <Icon name="lock" className="s" /> Final value is confirmed against the day&apos;s gold rate before any payment is collected.
      </p>
    </>
  );
}

function TrustBar() {
  return (
    <section className="trust">
      <div className="wrap trust-in">
        <span className="t"><Icon name="shield" /> IGI certified</span>
        <span className="t"><Icon name="ex" /> Lifetime exchange</span>
        <span className="t"><Icon name="ret" /> 15-day returns</span>
        <span className="t"><Icon name="ship" /> Free insured shipping</span>
        <span className="t"><Icon name="lock" /> Secure checkout</span>
      </div>
    </section>
  );
}
