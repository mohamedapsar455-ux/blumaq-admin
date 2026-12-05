import { Outlet } from 'react-router-dom';
import MobileBottomNav from './MobileBottomNav';
import Toast from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';
import useScrollReveal from '@/hooks/useScrollReveal';

export default function CartLayout() {
  useScrollReveal([]);

  return (
    <>
      <Outlet />
      <MobileBottomNav />
      <Toast />
      <Modal />
    </>
  );
}
