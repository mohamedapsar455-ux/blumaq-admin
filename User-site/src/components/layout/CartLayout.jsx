import { useLayoutEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Toast from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';
import useScrollReveal from '@/hooks/useScrollReveal';

export default function CartLayout() {
  useScrollReveal([]);
  useLayoutEffect(() => {
    document.body.classList.add('pg-cart');
    return () => document.body.classList.remove('pg-cart');
  }, []);

  return (
    <>
      <Outlet />
      <Toast />
      <Modal />
    </>
  );
}
