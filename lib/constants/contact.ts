/**
 * Single source of truth for contact details, so the footer, contact page,
 * contact modal and WhatsApp button can't drift out of sync.
 */
export const CONTACT = {
  email: "contact@Plotify.com",
  /** Human-readable phone number */
  phoneDisplay: "+91 8004959778",
  /** E.164 format, used for wa.me links */
  phoneE164: "+918004959778",
  /** Ready-made tel: link */
  phoneHref: "tel:+918004959778",
  address: "Jajmau, Kanpur",
  mapQuery: "Jajmau, Kanpur",
} as const;
