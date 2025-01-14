"use client";
import React, { useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { CONTACT } from "@/lib/constants/contact";

interface WhatsAppButtonProps {
  bottom?: string; // Allows passing a custom bottom position
  right?: string; // Allows passing a custom right position
  phoneNumber?: string; // International format, e.g. +918004959778
  message?: string; // Pre-filled chat message
}

const DEFAULT_MESSAGE = "Hi! I'm interested in a property I saw on Plotify.";

// wa.me expects digits only (no "+", spaces or dashes)
const sanitizePhone = (value: string): string => value.replace(/\D/g, "");

const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  bottom = "135px", // Default bottom position
  right = "20px", // Default right position
  phoneNumber = CONTACT.phoneE164,
  message = DEFAULT_MESSAGE,
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const href = `https://wa.me/${sanitizePhone(phoneNumber)}?text=${encodeURIComponent(message)}`;

  return (
    <div className="fixed z-50" style={{ bottom, right }}>
      {/* Tooltip */}
      <span
        role="tooltip"
        className={`absolute right-full top-1/2 -translate-y-1/2 mr-3 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-sm text-white shadow-lg transition-opacity duration-200 ${
          showTooltip ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        Chat with us on WhatsApp
      </span>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onFocus={() => setShowTooltip(true)}
        onBlur={() => setShowTooltip(false)}
        className="relative flex items-center justify-center rounded-full p-[10px] shadow-lg transition-transform duration-200 hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-300"
        style={{ backgroundColor: "#25D366" }}
      >
        {/* Soft pulse ring to draw attention */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full animate-ping opacity-30"
          style={{ backgroundColor: "#25D366" }}
        />
        <FaWhatsapp size={30} color="white" className="relative" />
      </a>
    </div>
  );
};

export default WhatsAppButton;
