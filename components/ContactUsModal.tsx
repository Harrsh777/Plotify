"use client";

import React, { useEffect, useState } from 'react';

interface ContactUsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CONTACT_EMAIL = 'hello@letstalk.com';
const CONTACT_PHONE_DISPLAY = '+91 8004959778';
const CONTACT_PHONE_HREF = 'tel:+918004959778';

const ContactUsModal: React.FC<ContactUsModalProps> = ({ isOpen, onClose }) => {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  // Close on Escape while the modal is open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Reset the copy feedback whenever the modal is reopened
  useEffect(() => {
    if (isOpen) setCopyState('idle');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopyState('copied');
    } catch (error) {
      setCopyState('failed');
    }
    // Return the button to its normal label after a short delay
    setTimeout(() => setCopyState('idle'), 2500);
  };

  const copyLabel =
    copyState === 'copied'
      ? 'Copied!'
      : copyState === 'failed'
      ? 'Copy failed, try again'
      : 'Copy E-mail address';

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-dialog-title"
        className="relative bg-white rounded-lg p-8 shadow-lg max-w-lg w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-600 hover:text-gray-900 z-50"
          aria-label="Close"
        >
          &#x2715;
        </button>

        {/* Background Image */}
        <div className="absolute inset-0 rounded-lg overflow-hidden opacity-80" aria-hidden="true">
          <img
            src="/images/map.png" // Use the correct image path
            alt=""
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-10 text-center">
          <h1 id="contact-dialog-title" className="text-4xl font-bold text-gray-800 mb-6">
            Say hello to us!
          </h1>

          <div className="text-left mb-6">
            <p className="text-gray-800 font-bold">ADDRESS</p>
            <p className="font-bold text-gray-800">Jajmau, Kanpur</p>
          </div>

          <div className="text-left mb-6">
            <p className="text-gray-800 font-bold">PHONE</p>
            <a href={CONTACT_PHONE_HREF} className="font-bold text-gray-800 hover:underline">
              {CONTACT_PHONE_DISPLAY}
            </a>
          </div>

          <div className="text-left mb-6">
            <p className="text-gray-600 font-bold">E-MAIL</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-gray-800 hover:underline">
              {CONTACT_EMAIL}
            </a>
          </div>

          <button
            onClick={handleCopyEmail}
            className={`py-2 px-4 rounded-lg text-white transition-colors duration-200 ${
              copyState === 'copied'
                ? 'bg-green-600'
                : copyState === 'failed'
                ? 'bg-red-500'
                : 'bg-blue-500 hover:bg-blue-600'
            }`}
            aria-live="polite"
          >
            {copyLabel}
          </button>

          <div className="mt-8 flex justify-center space-x-4">
            <a href="#" className="text-blue-500">
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href="#" className="text-blue-500">
              <i className="fab fa-twitter"></i>
            </a>
            <a href="#" className="text-blue-500">
              <i className="fab fa-behance"></i>
            </a>
            <div className="flex justify-center space-x-4 mt-4">
            {/* Ensure all icons are of the same size using Tailwind classes */}
            <a href="#"><img src="/images/google.png" alt="Google" className="w-8 h-8 invert" /></a>
            <a href="#"><img src="/images/twitter.png" alt="Twitter" className="w-8 h-8 invert" /></a>
            <a href="https://www.instagram.com/flatpur/profilecard/?igsh=aHJrdzd0amV2Zjc3"><img src="/images/instagram.png" alt="Instagram" className="w-8 h-8 invert" /></a>
            <a href="https://www.youtube.com/@Plotify"><img src="/images/youtube.png" alt="YouTube" className="w-8 h-8 invert" /></a>
            <a href="#"><img src="/images/github.png" alt="GitHub" className="w-8 h-8 invert" /></a>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUsModal;
