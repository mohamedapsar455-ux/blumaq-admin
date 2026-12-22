import { useCallback, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import api from '@/api/client';
import DefaultLayout from '@/components/layout/DefaultLayout';
import CartLayout from '@/components/layout/CartLayout';
import HomePage from '@/pages/HomePage';
import ShopPage from '@/pages/ShopPage';
import CategoryPage from '@/pages/CategoryPage';
import ProductPage from '@/pages/ProductPage';
import SearchPage from '@/pages/SearchPage';
import CartPage from '@/pages/CartPage';
import ContactPage from '@/pages/ContactPage';
import FaqPage from '@/pages/FaqPage';
import NotFoundPage from '@/pages/NotFoundPage';
import AccountPage from '@/pages/AccountPage';
import StoryPage from '@/pages/StoryPage';

export default function App() {
  const [construction, setConstruction] = useState(null);
  const [statusError, setStatusError] = useState(false);
  const [retry, setRetry] = useState(0);
  const loadConstructionStatus = useCallback(async () => {
    try {
      const response = await api.get('/settings/construction-status');
      setConstruction(Boolean(response.data?.data?.enabled));
      setStatusError(false);
    } catch (error) {
      // Older API deployments may not expose this optional status endpoint. Keep
      // the storefront available in that case instead of replacing it with an error page.
      if (error?.response?.status === 404) {
        setConstruction(false);
        setStatusError(false);
      } else {
        setConstruction(null);
        setStatusError(true);
      }
    }
  }, []);

  useEffect(() => {
    loadConstructionStatus();
    const timer = window.setInterval(loadConstructionStatus, 30000);
    const onFocus = () => loadConstructionStatus();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [loadConstructionStatus, retry]);

  if (construction === null) return <main className="construction-status" aria-live="polite">
    {statusError ? <><h1>Website status is temporarily unavailable</h1><p>Please try again shortly.</p><button type="button" onClick={() => setRetry((current) => current + 1)}>Retry</button></> : <p>Loading website…</p>}
  </main>;
  if (construction) return <main className="construction-status"><div className="construction-status__content"><span aria-hidden="true" className="construction-status__mark">✦</span><p className="construction-status__eyebrow">Blumaq Diamonds</p><h1>Site is under construction</h1><p>We’re making updates to our website. Please check back soon.</p></div></main>;

  return (
    <Routes>
      {/* Keep Our Story on the same storefront chrome as the other public pages. */}
      <Route element={<DefaultLayout showSeo={false} />}>
        <Route path="/our-story" element={<StoryPage />} />
        <Route path="/best-diamond-jewellery-shop-in-madurai" element={<StoryPage />} />
      </Route>

      {/* Pages with full header/footer/nav */}
      <Route element={<DefaultLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/shop.html" element={<ShopPage />} />
        <Route path="/categories" element={<CategoryPage />} />
        <Route path="/category.html" element={<CategoryPage />} />
        <Route path="/category/:slug" element={<ShopPage />} />
        <Route path="/product/:code" element={<ProductPage />} />
        <Route path="/product.html" element={<ProductPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/search.html" element={<SearchPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/contact.html" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/faq.html" element={<FaqPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/index.html" element={<HomePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Cart with checkout header (no main header/footer) */}
      <Route element={<CartLayout />}>
        <Route path="/cart" element={<CartPage />} />
        <Route path="/cart.html" element={<CartPage />} />
      </Route>
    </Routes>
  );
}
