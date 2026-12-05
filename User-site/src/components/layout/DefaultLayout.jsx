import { Outlet, useLocation } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import MobileBottomNav from './MobileBottomNav';
import WhatsAppFAB from './WhatsAppFAB';
import BackToTop from './BackToTop';
import SeoSection from './SeoSection';
import Toast from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';
import useSiteData from '@/hooks/useSiteData';
import useLenis from '@/hooks/useLenis';
import useScrollReveal from '@/hooks/useScrollReveal';
import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function DefaultLayout() {
  const { categories, rates, announcements, settings } = useSiteData();
  const location = useLocation();
  useLenis();
  useScrollReveal([location.pathname, location.search]);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [location.pathname, location.search]);

  const promoItems = announcements.length > 0
    ? announcements
    : [
        '<b>Today\'s 22K gold rate</b> — loading…',
        '100% <b>IGI certified</b> · Dosham-free natural diamonds',
        'Free <b>try-at-home</b> in Madurai · Free insured shipping across India',
      ];

  return (
    <>
      <AnnouncementBar items={promoItems} />
      <Header categories={categories} rates={rates} media={settings?.sections?.find((section) => section.key === 'promo_strip')?.media} />
      <Outlet />
      <SeoSection />
      <Footer settings={settings} />
      <MobileBottomNav />
      <WhatsAppFAB />
      <BackToTop />
      <Toast />
      <Modal />
    </>
  );
}
