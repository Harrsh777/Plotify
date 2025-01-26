'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import AuthModal from '@/components/auth/LoginModal';

interface HomePageWrapperProps {
  children: React.ReactNode;
}

export default function HomePageWrapper({ children }: HomePageWrapperProps) {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const searchParams = useSearchParams();

  const closeLoginModal = useCallback(() => setShowLoginModal(false), []);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    // Check if login parameter is present
    const loginParam = searchParams.get('login');
    if (loginParam === 'true') {
      setShowLoginModal(true);
      // Remove the parameter from URL without reloading
      const url = new URL(window.location.href);
      url.searchParams.delete('login');
      window.history.replaceState({}, '', url.toString());
    }
  }, [searchParams, isMounted]);

  // While the login modal is open: close on Escape and stop the page behind it from scrolling
  useEffect(() => {
    if (!showLoginModal) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLoginModal();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showLoginModal, closeLoginModal]);

  // Don't render anything until mounted to prevent hydration mismatch
  if (!isMounted) {
    return <>{children}</>;
  }

  return (
    <>
      {children}
      {showLoginModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={closeLoginModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Log in"
            className="w-full max-w-lg rounded-2xl overflow-hidden p-0 border-0 shadow-2xl bg-white mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <AuthModal
              initialTab="login"
              onClose={closeLoginModal}
            />
          </div>
        </div>
      )}
    </>
  );
}
