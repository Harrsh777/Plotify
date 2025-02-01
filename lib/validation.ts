// Deliberately simple: one "@", no spaces, and a dot in the domain.
// Real verification happens when the confirmation email is sent.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (value: string): boolean => EMAIL_PATTERN.test(value.trim());
